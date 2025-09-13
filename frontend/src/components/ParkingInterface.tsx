'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MapPin, 
  Clock, 
  CreditCard, 
  Car,
  Play,
  Square,
  Star,
  TrendingUp,
  Zap
} from 'lucide-react'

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

interface ParkingInterfaceProps {
  locations: Location[]
  activeSession: ParkingSession | null
  onStartParking: (locationId: number, estimatedHours: number) => void
  onEndParking: (sessionId: number) => void
}

const ParkingInterface: React.FC<ParkingInterfaceProps> = ({
  locations,
  activeSession,
  onStartParking,
  onEndParking
}) => {
  const [selectedLocation, setSelectedLocation] = useState<number | null>(null)
  const [estimatedHours, setEstimatedHours] = useState(1)

  const formatDuration = (startTime: number) => {
    const elapsed = Date.now() - startTime
    const hours = Math.floor(elapsed / (1000 * 60 * 60))
    const minutes = Math.floor((elapsed % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}h ${minutes}m`
  }

  const calculateCurrentCost = (session: ParkingSession, location: Location) => {
    const elapsed = Date.now() - session.startTime
    const hours = Math.ceil(elapsed / (1000 * 60 * 60))
    return hours * location.hourlyRate
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Sessão Ativa */}
      <AnimatePresence>
        {activeSession && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-gradient-to-r from-blue-500/20 to-purple-600/20 border-2 border-blue-500/30 rounded-2xl p-5 mb-5"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <Car size={20} />
                Estacionamento Ativo
              </h3>
              <div className="bg-gradient-to-r from-green-400 to-green-600 text-black px-3 py-1 rounded-xl text-xs font-bold">
                ATIVO
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <MapPin size={16} className="text-blue-400" />
                <span>Vaga #{activeSession.locationId}</span>
              </div>
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <Clock size={16} className="text-green-400" />
                <span>{formatDuration(activeSession.startTime)}</span>
              </div>
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <CreditCard size={16} className="text-yellow-400" />
                <span>${(activeSession.amountPaid / 100).toFixed(2)}</span>
              </div>
              <div className="flex items-center gap-2 text-white/80 text-sm">
                <Star size={16} className="text-red-400" />
                <span>+{Math.floor(activeSession.amountPaid / 100)} pts</span>
              </div>
            </div>

            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onEndParking(activeSession.id)}
                className="flex-1 flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white/80 font-semibold px-4 py-3 rounded-lg transition-all duration-300 border border-white/20"
              >
                <Square size={16} />
                Finalizar
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="flex-1 flex items-center justify-center gap-2 btn-primary"
              >
                <TrendingUp size={16} />
                Estender
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lista de Localizações */}
      <div className="flex flex-col gap-4">
        {locations.map((location) => {
          const availabilityPercentage = (location.availableSlots / location.totalSlots) * 100
          const isSelected = selectedLocation === location.id

          return (
            <motion.div
              key={location.id}
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
              className={`glass-card p-5 transition-all duration-300 ${
                isSelected ? 'border-blue-500/50 bg-blue-500/10' : ''
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-base font-semibold text-white mb-1">
                    {location.name}
                  </h3>
                  <p className="text-sm text-white/70">
                    {location.address}
                  </p>
                </div>
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 py-1 rounded-lg font-semibold text-sm">
                  ${(location.hourlyRate / 100).toFixed(2)}/h
                </div>
              </div>

              <div className="flex gap-4 mb-4">
                <div className="flex items-center gap-2 text-sm text-white/80">
                  <Car size={16} className="text-blue-400" />
                  <span>{location.availableSlots}/{location.totalSlots} vagas</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-white/80">
                  <MapPin size={16} className="text-green-400" />
                  <span>{location.distance} km</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-white/80">
                  <Zap size={16} className="text-yellow-400" />
                  <span>Disponível</span>
                </div>
              </div>

              <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-4">
                <div 
                  className={`h-full transition-all duration-300 ${
                    availabilityPercentage > 50 
                      ? 'bg-gradient-to-r from-green-400 to-green-600'
                      : availabilityPercentage > 20
                      ? 'bg-gradient-to-r from-yellow-400 to-yellow-600'
                      : 'bg-gradient-to-r from-red-400 to-red-600'
                  }`}
                  style={{ width: `${availabilityPercentage}%` }}
                />
              </div>

              {!activeSession && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onStartParking(location.id, estimatedHours)}
                  className="w-full flex items-center justify-center gap-2 btn-primary"
                >
                  <Play size={16} />
                  Estacionar Agora
                </motion.button>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default ParkingInterface
