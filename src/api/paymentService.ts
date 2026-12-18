import http, { unwrapData, type ApiEnvelope } from './http'

export interface PaymentProduct {
  id: string
  name: string
  name_zh: string
  description: string
  amount_usd: number
}

export interface ChainOption {
  id: string
  family: 'evm' | 'solana' | 'bitcoin'
  name: string
  chain_id_hex?: string
  asset: string
  contract_address?: string
  decimals: number
  recipient_address: string
  explorer_tx_prefix: string
}

export interface PaymentConfig {
  stripe_enabled: boolean
  products: PaymentProduct[]
  chains: ChainOption[]
}

export interface PaymentOrder {
  id: string
  product_id: string
  product_name: string
  provider: 'web3' | 'stripe'
  chain: string
  asset: string
  amount_usd: number
  recipient_address: string
  status: 'pending' | 'paid' | 'expired'
  tx_hash?: string
  stripe_session_id?: string
  payer_address?: string
  unlock_token?: string
  created_at: string
  paid_at?: string
  expires_at: string
}

export interface StripeCheckoutResponse {
  order_id: string
  session_id: string
  checkout_url: string
}

export async function fetchPaymentConfig(): Promise<PaymentConfig> {
  const res = await http.get<ApiEnvelope<PaymentConfig>>('/api/v1/payments/config')
  return unwrapData(res.data)
}

export async function createWeb3Order(productId: string, chain: string): Promise<PaymentOrder> {
  const res = await http.post<ApiEnvelope<PaymentOrder>>('/api/v1/payments/orders', {
    product_id: productId,
    chain,
  })
  return unwrapData(res.data)
}

export async function verifyWeb3Order(orderId: string, txHash: string, chain: string): Promise<PaymentOrder> {
  const res = await http.post<ApiEnvelope<PaymentOrder>>(
    `/api/v1/payments/orders/${encodeURIComponent(orderId)}/verify-web3`,
    { tx_hash: txHash, chain },
  )
  return unwrapData(res.data)
}

export async function createStripeCheckout(productId: string): Promise<StripeCheckoutResponse> {
  const res = await http.post<ApiEnvelope<StripeCheckoutResponse>>('/api/v1/payments/stripe/checkout', {
    product_id: productId,
  })
  return unwrapData(res.data)
}

/**
 * Encodes ERC-20 `transfer(address to, uint256 value)` calldata (EIP-1193 compatible).
 * Selector: 0xa9059cbb
 */
export function encodeErc20TransferData(recipientAddress: string, amountUsd: number, decimals: number): string {
  const addrClean = recipientAddress.toLowerCase().replace(/^0x/, '').padStart(64, '0')
  const scaled = BigInt(Math.round(amountUsd * 100)) * (10n ** BigInt(Math.max(0, decimals - 2)))
  const valueHex = scaled.toString(16).padStart(64, '0')
  return `0xa9059cbb${addrClean}${valueHex}`
}

/**
 * Sends a real ERC-20 stablecoin transfer via injected EIP-1193 Web3 wallet (MetaMask / OKX / Coinbase / Rabby).
 */
export async function sendEvmTokenPayment(chain: ChainOption, amountUsd: number): Promise<string> {
  const eth = (window as any).ethereum
  if (!eth || typeof eth.request !== 'function') {
    throw new Error('NO_WALLET')
  }
  if (!chain.contract_address || !chain.chain_id_hex) {
    throw new Error('UNSUPPORTED_EVM_CHAIN')
  }

  const accounts: string[] = await eth.request({ method: 'eth_requestAccounts' })
  const from = accounts?.[0]
  if (!from) {
    throw new Error('NO_ACCOUNT')
  }

  // Switch network if needed
  const currentChainId: string = await eth.request({ method: 'eth_chainId' })
  if (currentChainId?.toLowerCase() !== chain.chain_id_hex.toLowerCase()) {
    await eth.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: chain.chain_id_hex }],
    })
  }

  const data = encodeErc20TransferData(chain.recipient_address, amountUsd, chain.decimals)
  const txHash: string = await eth.request({
    method: 'eth_sendTransaction',
    params: [{
      from,
      to: chain.contract_address,
      value: '0x0',
      data,
    }],
  })
  return txHash
}
