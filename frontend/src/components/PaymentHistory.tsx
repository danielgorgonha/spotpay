'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { History, MapPin, Clock, CreditCard, Star, Filter } from 'lucide-react'

interface User {
  address: string
  totalSpent: number
  totalSessions: number
}

interface PaymentHistoryProps {
  user: User | null
}

const PaymentHistory: React.FC<PaymentHistoryProps> = ({ user }) => {
  // Mock data - em produção viria do smart contract
  const historyData = [
    {
      id: 1,
      locationName: 'Shopping Center',
      locationAddress: '123 Main St, Downtown',
      amount: 1100, // $11.00
      date: new Date(Date.now() - 3600000), // 1 hora atrás
      duration: '2h 15m',
      points: 11,
      status: 'completed',
      slotId: 15
    },
    {
      id: 2,
      locationName: 'Airport Terminal',
      locationAddress: '456 Airport Blvd',
      amount: 2400, // $24.00
      date: new Date(Date.now() - 86400000), // 1 dia atrás
      duration: '3h 00m',
      points: 24,
      status: 'completed',
      slotId: 8
    },
    {
      id: 3,
      locationName: 'Hospital Parking',
      locationAddress: '789 Medical Dr',
      amount: 900, // $9.00
      date: new Date(Date.now() - 172800000), // 2 dias atrás
      duration: '3h 00m',
      points: 9,
      status: 'completed',
      slotId: 22
    },
    {
      id: 4,
      locationName: 'Shopping Center',
      locationAddress: '123 Main St, Downtown',
      amount: 1650, // $16.50
      date: new Date(Date.now() - 259200000), // 3 dias atrás
      duration: '3h 00m',
      points: 16,
      status: 'completed',
      slotId: 7
    },
    {
      id: 5,
      locationName: 'Office Building',
      locationAddress: '321 Business Ave',
      amount: 800, // $8.00
      date: new Date(Date.now() - 345600000), // 4 dias atrás
      duration: '2h 40m',
      points: 8,
      status: 'completed',
      slotId: 12
    }
  ]

  const formatDate = (date: Date) => {
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    
    if (days === 0) return 'Hoje'
    if (days === 1) return 'Ontem'
    if (days < 7) return `${days} dias atrás`
    
    return date.toLocaleDateString('pt-BR')
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-5">
        <div className="text-center py-10 px-5 text-white/70">
          <div className="text-5xl mb-4 opacity-50">📱</div>
          <h3 className="text-lg font-semibold text-white mb-2">Conecte sua carteira</h3>
          <p className="text-sm text-white/70">Para ver seu histórico de pagamentos</p>
        </div>
      </div>
    )
  }

  if (historyData.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <History size={24} />
            Histórico de Pagamentos
          </h2>
        </div>
        
        <div className="text-center py-10 px-5 text-white/70">
          <div className="text-5xl mb-4 opacity-50">🚗</div>
          <h3 className="text-lg font-semibold text-white mb-2">Nenhum estacionamento ainda</h3>
          <p className="text-sm text-white/70">Seus pagamentos aparecerão aqui após o primeiro estacionamento</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <History size={24} />
          Histórico de Pagamentos
        </h2>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg px-4 py-2 text-white transition-all duration-300"
        >
          <Filter size={16} />
          Filtrar
        </motion.button>
      </div>

      <div className="flex flex-col gap-3">
        {historyData.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
            className="glass-card p-4 transition-all duration-300 hover:bg-white/10 hover:border-white/20 hover:translate-x-1"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h3 className="text-base font-semibold text-white mb-1">
                  {item.locationName}
                </h3>
                <p className="text-sm text-white/70">
                  {item.locationAddress}
                </p>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-yellow-400 mb-1">
                  ${(item.amount / 100).toFixed(2)}
                </div>
                <div className="text-xs text-white/60">
                  {formatDate(item.date)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="flex items-center gap-2 text-sm text-white/80">
                <MapPin size={16} className="text-blue-400" />
                <span>Vaga #{item.slotId}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/80">
                <Clock size={16} className="text-green-400" />
                <span>{item.duration}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/80">
                <Star size={16} className="text-yellow-400" />
                <span>+{item.points} pts</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-white/80">
                <div className={`px-2 py-1 rounded-md text-xs font-bold ${
                  item.status === 'completed' 
                    ? 'bg-gradient-to-r from-green-400 to-green-600 text-black'
                    : item.status === 'active'
                    ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                    : 'bg-gradient-to-r from-red-400 to-red-600 text-white'
                }`}>
                  {item.status.toUpperCase()}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default PaymentHistory
