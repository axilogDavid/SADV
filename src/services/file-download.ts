/**
 * Declenchement du telechargement d'un fichier dans le navigateur
 */
export function telechargerFichier(contenu: string, nomFichier: string): void {
  const blob = new Blob([contenu], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nomFichier
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
