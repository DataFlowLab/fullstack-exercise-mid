export type CsvRecord = {
  line: number
  values: string[]
}

export type ParsedCsv = {
  header: string[]
  records: CsvRecord[]
}

export function parseCsv(text: string): ParsedCsv {
  const lines = text.split('\n')
  const header = (lines[0] ?? '').split(',').map((h) => h.trim().toLowerCase())

  const records: CsvRecord[] = []
  lines.slice(1).forEach((line, i) => {
    if (line.trim() === '') return
    records.push({ line: i + 2, values: line.split(',') })
  })

  return { header, records }
}

export function recordToObject(header: string[], values: string[]): Record<string, string> {
  const obj: Record<string, string> = {}
  header.forEach((key, i) => {
    obj[key] = values[i] ?? ''
  })
  return obj
}
