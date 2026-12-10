// src/utils/highlightMetrics.ts
// Safely splits text into normal and high-contrast metric segments without using v-html.

export interface MetricSegment {
  text: string
  highlight: boolean
}

const METRIC_PATTERN =
  /(MAPE\s*<\s*12%|GPA\s*\d\.\d\/\d\.\d|QS\s*(?:前\s*100|Top\s*100)|1,233\s*(?:名首登用户|first-login users)|10\s*(?:种共同语言|shared languages)|24\s*(?:项证书|项数据与\s*AI\s*领域专业证书|professional certificates|certificates)|10,000\+|5,000\+|500\+|300%|10%\+|8\.5%|6\.3%|百万条语料|millions of corpus entries|0\s*失误|0-error|雅思\s*6\.5|IELTS\s*6\.5|3\s*个高潜力海外市场|3\s*high-potential overseas markets)/gi

export function tokenizeMetrics(input: string): MetricSegment[] {
  if (!input) return []
  const segments: MetricSegment[] = []
  let lastIndex = 0
  METRIC_PATTERN.lastIndex = 0

  let match: RegExpExecArray | null
  while ((match = METRIC_PATTERN.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: input.slice(lastIndex, match.index), highlight: false })
    }
    segments.push({ text: match[0], highlight: true })
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < input.length) {
    segments.push({ text: input.slice(lastIndex), highlight: false })
  }

  return segments
}
