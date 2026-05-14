// ── Pegando os elementos do HTML ──────────────────────────────
const input           = document.getElementById('item-input')
const botao           = document.getElementById('add-btn')
const lista           = document.getElementById('lista')
const listaConcluidos = document.getElementById('lista-concluidos')
const contador        = document.getElementById('contador')
const porcentagem     = document.getElementById('porcentagem')
const barraFill       = document.getElementById('barra-fill')
const progressoBox    = document.getElementById('progresso-box')
const vazioBanner     = document.getElementById('vazio')
const secaoConcluidos = document.getElementById('secao-concluidos')

// Array que guarda todos os itens
// Tenta carregar do localStorage; se não tiver nada, começa vazio
let itens = JSON.parse(localStorage.getItem('lista_compras') || '[]')

// ── Salvar no localStorage ────────────────────────────────────
function salvar() {
  // Converte o array em texto e salva no navegador
  localStorage.setItem('lista_compras', JSON.stringify(itens))
}

// ── Adicionar item ────────────────────────────────────────────
botao.addEventListener('click', function () {
  adicionarItem()
})

// Pressionar Enter também adiciona
input.addEventListener('keydown', function (evento) {
  if (evento.key === 'Enter') {
    adicionarItem()
  }
})

function adicionarItem() {
  const texto = input.value.trim()

  // Campo vazio: não faz nada
  if (texto === '') {
    input.focus()
    return
  }

  // Cria o objeto do item
  const novoItem = {
    id: Date.now(),
    nome: texto,
    concluido: false
  }

  // Adiciona no início da lista
  itens.unshift(novoItem)

  // Salva no navegador
  salvar()

  // Limpa o campo e devolve foco
  input.value = ''
  input.focus()

  renderizar()
}

// ── Marcar/desmarcar como concluído ──────────────────────────
function toggleConcluido(id) {
  const item = itens.find(function (i) { return i.id === id })
  item.concluido = !item.concluido
  salvar()
  renderizar()
}

// ── Excluir item ──────────────────────────────────────────────
function excluirItem(id) {
  itens = itens.filter(function (i) { return i.id !== id })
  salvar()
  renderizar()
}

// ── Criar o elemento <li> de um item ─────────────────────────
function criarElementoItem(item) {
  const li = document.createElement('li')
  li.className = 'item' + (item.concluido ? ' concluido' : '')

  // Checkbox
  const checkbox = document.createElement('input')
  checkbox.type = 'checkbox'
  checkbox.checked = item.concluido
  checkbox.title = item.concluido ? 'Desmarcar' : 'Marcar como pego'
  checkbox.addEventListener('change', function () {
    toggleConcluido(item.id)
  })

  // Nome do item
  const span = document.createElement('span')
  span.textContent = item.nome

  // Botão de excluir
  const btnExcluir = document.createElement('button')
  btnExcluir.className = 'btn-excluir'
  btnExcluir.textContent = '✕'
  btnExcluir.title = 'Excluir item'
  btnExcluir.addEventListener('click', function () {
    excluirItem(item.id)
  })

  // Monta o <li>
  li.appendChild(checkbox)
  li.appendChild(span)
  li.appendChild(btnExcluir)

  return li
}

// ── Renderizar toda a lista na tela ──────────────────────────
function renderizar() {
  // Separa pendentes e concluídos
  const pendentes   = itens.filter(function (i) { return !i.concluido })
  const concluidos  = itens.filter(function (i) { return i.concluido })

  // Limpa as duas listas
  lista.innerHTML = ''
  listaConcluidos.innerHTML = ''

  // Mostra ou esconde o banner de vazio
  vazioBanner.style.display = itens.length === 0 ? 'block' : 'none'

  // Preenche a lista de pendentes
  pendentes.forEach(function (item) {
    lista.appendChild(criarElementoItem(item))
  })

  // Preenche a seção de concluídos
  if (concluidos.length > 0) {
    secaoConcluidos.style.display = 'block'
    concluidos.forEach(function (item) {
      listaConcluidos.appendChild(criarElementoItem(item))
    })
  } else {
    secaoConcluidos.style.display = 'none'
  }

  // Atualiza barra de progresso
  atualizarProgresso(pendentes.length, concluidos.length)
}

// ── Atualizar barra de progresso ─────────────────────────────
function atualizarProgresso(pendentes, concluidos) {
  const total = pendentes + concluidos

  if (total === 0) {
    progressoBox.style.display = 'none'
    return
  }

  progressoBox.style.display = 'block'

  const pct = Math.round((concluidos / total) * 100)

  contador.textContent  = concluidos + ' de ' + total + ' no carrinho'
  porcentagem.textContent = pct + '%'
  barraFill.style.width = pct + '%'
}

// Renderiza ao iniciar (lista vazia)
renderizar()
