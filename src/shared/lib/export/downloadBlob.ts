// 브라우저에서 파일 내려받기: 임시 주소를 만들어 링크를 누른 뒤 바로 지움
export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
