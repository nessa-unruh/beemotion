export class Erro extends Error {
  status: number
  codigo: string
  detalhes: Record<string, unknown>
  constructor(status: number, codigo: string, mensagem: string, detalhes: Record<string, unknown> = {}) {
    super(mensagem)
    this.status = status
    this.codigo = codigo
    this.detalhes = detalhes
  }
}
