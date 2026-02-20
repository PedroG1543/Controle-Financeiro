import { useState, useEffect } from 'react'
import './App.css'

function Home() {
  // Carregar transações do localStorage ao iniciar
  const [transactions, setTransactions] = useState(() => {
    const savedTransactions = localStorage.getItem('financeiro-transacoes')
    return savedTransactions ? JSON.parse(savedTransactions) : []
  })

  // Salvar transações no localStorage sempre que mudar
  useEffect(() => {
    localStorage.setItem('financeiro-transacoes', JSON.stringify(transactions))
  }, [transactions])

  // Gerar ID único para novas transações
  const generateId = () => {
    return Date.now() + Math.random()
  }
  
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    type: 'income',
    date: ''
  })
  
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState('todos')
  const [activeFilter, setActiveFilter] = useState('all') // 'all', 'income', 'expense'

  const months = [
    { value: 'todos', label: 'Todos os meses' },
    { value: '01', label: 'Janeiro' },
    { value: '02', label: 'Fevereiro' },
    { value: '03', label: 'Março' },
    { value: '04', label: 'Abril' },
    { value: '05', label: 'Maio' },
    { value: '06', label: 'Junho' },
    { value: '07', label: 'Julho' },
    { value: '08', label: 'Agosto' },
    { value: '09', label: 'Setembro' },
    { value: '10', label: 'Outubro' },
    { value: '11', label: 'Novembro' },
    { value: '12', label: 'Dezembro' }
  ]

  const getFilteredTransactions = () => {
    let filtered = transactions
    
    // Filtrar por mês
    if (selectedMonth !== 'todos') {
      filtered = filtered.filter(transaction => {
        const transactionMonth = transaction.date.substring(5, 7)
        return transactionMonth === selectedMonth
      })
    }
    
    // Filtrar por tipo (receita/despesa)
    if (activeFilter !== 'all') {
      filtered = filtered.filter(transaction => transaction.type === activeFilter)
    }
    
    return filtered
  }

  const filteredTransactions = getFilteredTransactions()

  const calculateBalance = () => {
    return calculateIncome() - calculateExpenses()
  }

  const calculateIncome = () => {
    let incomeTransactions = transactions.filter(t => t.type === 'income')
    
    // Filtrar por mês se selecionado
    if (selectedMonth !== 'todos') {
      incomeTransactions = incomeTransactions.filter(transaction => {
        const transactionMonth = transaction.date.substring(5, 7)
        return transactionMonth === selectedMonth
      })
    }
    
    return incomeTransactions.reduce((acc, t) => acc + t.amount, 0)
  }

  const calculateExpenses = () => {
    let expenseTransactions = transactions.filter(t => t.type === 'expense')
    
    // Filtrar por mês se selecionado
    if (selectedMonth !== 'todos') {
      expenseTransactions = expenseTransactions.filter(transaction => {
        const transactionMonth = transaction.date.substring(5, 7)
        return transactionMonth === selectedMonth
      })
    }
    
    return expenseTransactions.reduce((acc, t) => acc + Math.abs(t.amount), 0)
  }

  const calculateFilteredBalance = () => {
    return filteredTransactions.reduce((acc, transaction) => acc + transaction.amount, 0)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.description || !formData.amount || !formData.date) {
      alert('Preencha todos os campos!')
      return
    }

    const amount = parseFloat(formData.amount)
    if (isNaN(amount)) {
      alert('Valor inválido!')
      return
    }

    if (editingId) {
      setTransactions(prev => prev.map(transaction => 
        transaction.id === editingId 
          ? { 
              ...transaction, 
              description: formData.description, 
              amount: formData.type === 'expense' ? -Math.abs(amount) : Math.abs(amount),
              type: formData.type,
              date: formData.date 
            }
          : transaction
      ))
      setEditingId(null)
    } else {
      const newTransaction = {
        id: generateId(),
        description: formData.description,
        amount: formData.type === 'expense' ? -Math.abs(amount) : Math.abs(amount),
        type: formData.type,
        date: formData.date
      }
      setTransactions(prev => [...prev, newTransaction])
    }

    setFormData({
      description: '',
      amount: '',
      type: 'income',
      date: ''
    })
    setShowForm(false)
  }

  const handleEdit = (transaction) => {
    setFormData({
      description: transaction.description,
      amount: Math.abs(transaction.amount).toString(),
      type: transaction.type,
      date: transaction.date
    })
    setEditingId(transaction.id)
    setShowForm(true)
  }

  const handleDelete = (id) => {
    if (confirm('Tem certeza que deseja excluir esta transação?')) {
      setTransactions(prev => prev.filter(transaction => transaction.id !== id))
    }
  }

  const handleCancel = () => {
    setFormData({
      description: '',
      amount: '',
      type: 'income',
      date: ''
    })
    setEditingId(null)
    setShowForm(false)
  }

  const handleCardClick = (type) => {
    if (activeFilter === type) {
      setActiveFilter('all') // Se já estiver filtrando, remove o filtro
    } else {
      setActiveFilter(type) // Aplica o filtro
    }
  }

  return (
    <div className="finance-container">
      <h1>Controle Financeiro</h1>
      
      <div className="summary">
        <div 
          className={`summary-card income ${activeFilter === 'income' ? 'active' : ''}`}
          onClick={() => handleCardClick('income')}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="currentColor"/>
            </svg>
          </div>
          <h3>Receitas</h3>
          <p>R$ {calculateIncome().toFixed(2)}</p>
        </div>
        <div 
          className={`summary-card expense ${activeFilter === 'expense' ? 'active' : ''}`}
          onClick={() => handleCardClick('expense')}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" fill="currentColor"/>
            </svg>
          </div>
          <h3>Despesas</h3>
          <p>R$ {calculateExpenses().toFixed(2)}</p>
        </div>
        <div className="summary-card balance">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
              <path d="M21 18v1c0 1.1-.9 2-2 2H5c-1.11 0-2-.9-2-2V5c0-1.1.89-2 2-2h14c1.1 0 2 .9 2 2v1h-9c-1.11 0-2 .9-2 2v8c0 1.1.89 2 2 2h9zm-9-2h10V8H12v8zm4-2.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z" fill="currentColor"/>
            </svg>
          </div>
          <h3>Saldo</h3>
          <p>R$ {calculateFilteredBalance().toFixed(2)}</p>
        </div>
      </div>

      <button 
        className="add-btn" 
        onClick={() => setShowForm(!showForm)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" style={{ marginRight: '8px', verticalAlign: 'middle' }}>
          <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" fill="currentColor"/>
        </svg>
        {showForm ? 'Cancelar' : 'Adicionar Transação'}
      </button>

      {showForm && (
        <form className="transaction-form" onSubmit={handleSubmit}>
          <h3>
            <svg width="25" height="25" viewBox="0 0 24 24" fill="none" style={{ marginRight: '10px', verticalAlign: 'middle' }}>
              <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" fill="currentColor"/>
            </svg>
            {editingId ? 'Editar Transação' : 'Nova Transação'}
          </h3>
          
          <div className="form-group">
            <label>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '5px', verticalAlign: 'middle' }}>
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="currentColor"/>
              </svg>
              Descrição:
            </label>
            <input
              type="text"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Ex: Salário, Aluguel, etc."
            />
          </div>

          <div className="form-group">
            <label>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '5px', verticalAlign: 'middle' }}>
                <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z" fill="currentColor"/>
              </svg>
              Valor (R$):
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleInputChange}
              placeholder="0.00"
              step="0.01"
              min="0"
            />
          </div>

          <div className="form-group">
            <label>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '5px', verticalAlign: 'middle' }}>
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
              </svg>
              Tipo:
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleInputChange}
            >
              <option value="income">Receita</option>
              <option value="expense">Despesa</option>
            </select>
          </div>

          <div className="form-group">
            <label>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '5px', verticalAlign: 'middle' }}>
                <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z" fill="currentColor"/>
              </svg>
              Data:
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
            />
          </div>

          <div className="form-buttons">
            <button type="submit" className="save-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '5px', verticalAlign: 'middle' }}>
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="currentColor"/>
              </svg>
              {editingId ? 'Atualizar' : 'Salvar'}
            </button>
            <button type="button" className="cancel-btn" onClick={handleCancel}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '5px', verticalAlign: 'middle' }}>
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" fill="currentColor"/>
              </svg>
              Cancelar
            </button>
          </div>
        </form>
      )}

      <div className="transactions-list">
        <div className="filter-header">
          <h2>Histórico de Transações</h2>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="minimal-select"
          >
            {months.map(month => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
        </div>
        
        {filteredTransactions.length === 0 ? (
          <p className="empty-message">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" style={{ display: 'block', margin: '0 auto 15px', opacity: 0.5 }}>
              <path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z" fill="currentColor"/>
            </svg>
            {selectedMonth === 'todos' ? 'Nenhuma transação encontrada.' : `Nenhuma transação encontrada para ${months.find(m => m.value === selectedMonth)?.label}.`}
          </p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '5px', verticalAlign: 'middle' }}>
                    <path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z" fill="currentColor"/>
                  </svg>
                  Data
                </th>
                <th>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '5px', verticalAlign: 'middle' }}>
                    <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" fill="currentColor"/>
                  </svg>
                  Descrição
                </th>
                <th>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '5px', verticalAlign: 'middle' }}>
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="currentColor"/>
                  </svg>
                  Tipo
                </th>
                <th>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ marginRight: '5px', verticalAlign: 'middle' }}>
                    <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z" fill="currentColor"/>
                  </svg>
                  Valor
                </th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map(transaction => (
                  <tr key={transaction.id} className={transaction.type}>
                    <td>{new Date(transaction.date).toLocaleDateString('pt-BR')}</td>
                    <td>{transaction.description}</td>
                    <td>
                      <span className={transaction.type === 'income' ? 'income-value' : 'expense-value'}>
                        {transaction.type === 'income' ? 'Receita' : 'Despesa'}
                      </span>
                    </td>
                    <td className={transaction.type === 'income' ? 'income-value' : 'expense-value'}>
                      R$ {Math.abs(transaction.amount).toFixed(2)}
                    </td>
                    <td>
                      <button 
                        className="edit-btn" 
                        onClick={() => handleEdit(transaction)}
                      >
                        Editar
                      </button>
                      <button 
                        className="delete-btn" 
                        onClick={() => handleDelete(transaction.id)}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default Home
