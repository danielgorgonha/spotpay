'use client'

import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MapPin, 
  Clock, 
  CreditCard, 
  Star,
  TrendingUp,
  Gift,
  History,
  Settings
} from 'lucide-react'

// Componentes
import Header from '@/components/Header'
import ParkingInterface from '@/components/ParkingInterface'
import PaymentHistory from '@/components/PaymentHistory'
import LocationMap from '@/components/LocationMap'

// Tipos
interface User {
  address: string
  totalSpent: number
  totalSessions: number
}

interface Location {
  id: number
  name: string
  address: string
  hourlyRate: number
  availableSlots: number
  totalSlots: number
  distance: number
}

interface ParkingSession {
  id: number
  locationId: number
  startTime: number
  endTime?: number
  amountPaid: number
  status: 'active' | 'completed' | 'cancelled' | 'towed'
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('parking')
  const [user, setUser] = useState<User | null>(null)
  const [locations, setLocations] = useState<Location[]>([])
  const [activeSession, setActiveSession] = useState<ParkingSession | null>(null)

  // Simular dados do usuário (em produção, viria do smart contract)
  useEffect(() => {
    setUser({
      address: 'GABC123...',
      totalSpent: 12500,
      totalSessions: 45
    })

    setLocations([
      {
        id: 1,
        name: 'Shopping Center',
        address: '123 Main St, Downtown',
        hourlyRate: 550, // $5.50
        availableSlots: 45,
        totalSlots: 100,
        distance: 0.5
      },
      {
        id: 2,
        name: 'Airport Terminal',
        address: '456 Airport Blvd',
        hourlyRate: 800, // $8.00
        availableSlots: 12,
        totalSlots: 50,
        distance: 2.3
      },
      {
        id: 3,
        name: 'Hospital Parking',
        address: '789 Medical Dr',
        hourlyRate: 300, // $3.00
        availableSlots: 8,
        totalSlots: 30,
        distance: 1.2
      }
    ])

    // Simular sessão ativa
    setActiveSession({
      id: 1,
      locationId: 1,
      startTime: Date.now() - 3600000, // 1 hora atrás
      amountPaid: 1100, // $11.00
      status: 'active'
    })
  }, [])

  const handleStartParking = (locationId: number, estimatedHours: number) => {
    console.log('Starting parking session:', locationId, estimatedHours)
    // Implementar lógica de início de estacionamento
  }

  const handleEndParking = (sessionId: number) => {
    console.log('Ending parking session:', sessionId)
    setActiveSession(null)
    // Implementar lógica de fim de estacionamento
  }

  const tabs = [
    { id: 'parking', label: 'Estacionar', icon: MapPin },
    { id: 'history', label: 'Histórico', icon: History },
    { id: 'map', label: 'Mapa', icon: MapPin }
  ]

  return (
    <div className="min-h-screen w-full">
      <Header user={user} />
      
      <div className="max-w-7xl mx-auto w-full px-4 py-5">
        <div className="flex flex-col gap-5">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-card p-6"
          >
            <h2 className="text-2xl font-bold mb-2 gradient-text">
              🅿️ Bem-vindo ao SpotPay
            </h2>
            <p className="text-white/80 text-base mb-4">
              Sistema de pagamento inteligente para vagas de estacionamento
            </p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
                className="glass-card p-4 text-center"
              >
                <div className="text-xl font-bold text-white mb-1">
                  {user?.totalSessions || 0}
                </div>
                <div className="text-xs text-white/70">
                  Estacionamentos
                </div>
              </motion.div>
              
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
                className="glass-card p-4 text-center"
              >
                <div className="text-xl font-bold text-white mb-1">
                  ${((user?.totalSpent || 0) / 100).toFixed(2)}
                </div>
                <div className="text-xs text-white/70">
                  Total Gasto
                </div>
              </motion.div>
              
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
                className="glass-card p-4 text-center"
              >
                <div className="text-xl font-bold text-white mb-1">
                  {locations.length}
                </div>
                <div className="text-xs text-white/70">
                  Locais Disponíveis
                </div>
              </motion.div>
              
              <motion.div
                whileHover={{ scale: 1.05 }}
                transition={{ duration: 0.2 }}
                className="glass-card p-4 text-center"
              >
                <div className="text-xl font-bold text-white mb-1">
                  {activeSession ? 'Ativa' : 'Inativa'}
                </div>
                <div className="text-xs text-white/70">
                  Sessão Atual
                </div>
              </motion.div>
            </div>
          </motion.div>

          <div className="glass-card p-5">
            <div className="flex gap-2 mb-5 flex-wrap">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-lg font-medium text-sm transition-all duration-300 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <tab.icon size={18} />
                  {tab.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'parking' && (
                <motion.div
                  key="parking"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <ParkingInterface
                    locations={locations}
                    activeSession={activeSession}
                    onStartParking={handleStartParking}
                    onEndParking={handleEndParking}
                  />
                </motion.div>
              )}

              {activeTab === 'history' && (
                <motion.div
                  key="history"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <PaymentHistory user={user} />
                </motion.div>
              )}

              {activeTab === 'map' && (
                <motion.div
                  key="map"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <LocationMap locations={locations} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}