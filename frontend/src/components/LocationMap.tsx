'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { MapPin, Navigation, Car, Clock, DollarSign } from 'lucide-react'

interface Location {
  id: number
  name: string
  address: string
  hourlyRate: number
  availableSlots: number
  totalSlots: number
  distance: number
}

interface LocationMapProps {
  locations: Location[]
}

const LocationMap: React.FC<LocationMapProps> = ({ locations }) => {
  if (locations.length === 0) {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <MapPin size={24} />
            Mapa de Localizações
          </h2>
        </div>
        
        <div className="text-center py-10 px-5 text-white/70">
          <div className="text-5xl mb-4 opacity-50">🗺️</div>
          <h3 className="text-lg font-semibold text-white mb-2">Nenhuma localização disponível</h3>
          <p className="text-sm text-white/70">As localizações aparecerão aqui quando estiverem disponíveis</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <MapPin size={24} />
          Mapa de Localizações
        </h2>
      </div>

      <div className="glass-card p-6 min-h-[400px] relative overflow-hidden">
        <div className="w-full h-[300px] bg-gradient-to-br from-blue-500/10 to-purple-600/10 rounded-xl flex items-center justify-center text-white/70 text-lg mb-5 border-2 border-dashed border-white/20">
          🗺️ Mapa Interativo (Integração com Google Maps/OpenStreetMap)
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
          {locations.map((location, index) => {
            const availabilityPercentage = (location.availableSlots / location.totalSlots) * 100
            
            return (
              <motion.div
                key={location.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className={`glass-card p-4 relative transition-all duration-300 hover:bg-white/10 hover:-translate-y-1 ${
                  availabilityPercentage > 50 
                    ? 'border-green-400/30' 
                    : availabilityPercentage > 20
                    ? 'border-yellow-400/30'
                    : 'border-red-400/30'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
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

                <div className="grid grid-cols-3 gap-3 mb-3">
                  <div className="flex items-center gap-2 text-sm text-white/80">
                    <Car size={16} className="text-blue-400" />
                    <span>{location.availableSlots}/{location.totalSlots}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-white/80">
                    <Navigation size={16} className="text-green-400" />
                    <span>{location.distance} km</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-white/80">
                    <Clock size={16} className="text-yellow-400" />
                    <span>Disponível</span>
                  </div>
                </div>

                <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden mb-3">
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

                <div className="flex gap-2">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex-1 flex items-center justify-center gap-2 btn-primary text-xs py-2"
                  >
                    <Navigation size={14} />
                    Navegar
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex-1 flex items-center justify-center gap-2 btn-secondary text-xs py-2"
                  >
                    <DollarSign size={14} />
                    Estacionar
                  </motion.button>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default LocationMap
