'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Wallet, Coins, Star, Gift, MapPin } from 'lucide-react'

interface User {
  address: string
  totalSpent: number
  totalSessions: number
}

interface HeaderProps {
  user: User | null
}

const Header: React.FC<HeaderProps> = ({ user }) => {
  return (
    <header className="bg-black/30 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50 w-full">
      <div className="max-w-7xl mx-auto flex justify-between items-center w-full px-4 py-5">
        <div className="flex items-center gap-3 text-2xl font-bold gradient-text">
          🅿️ SpotPay
        </div>

        <div className="flex items-center gap-5">
          {user && (
            <>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10"
              >
                <Coins size={16} className="text-yellow-400" />
                <span className="text-sm font-medium">
                  ${(user.totalSpent / 100).toFixed(2)}
                </span>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/10"
              >
                <Star size={16} className="text-green-400" />
                <span className="text-sm font-medium">
                  {user.totalSessions} sessões
                </span>
              </motion.div>
            </>
          )}

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-medium px-5 py-3 rounded-full transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/25"
          >
            <Wallet size={16} />
            {user ? `${user.address.slice(0, 6)}...${user.address.slice(-4)}` : 'Connect Wallet'}
          </motion.button>
        </div>
      </div>
    </header>
  )
}

export default Header
