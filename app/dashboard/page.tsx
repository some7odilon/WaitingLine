"use client"

import React, { useEffect, useState } from 'react'
import Wrapper from '../components/wrapper'
import { useUser } from '@clerk/nextjs'
import { Ticket } from '@/type'
import { get10LatsFinishedStatistique, getTicketStatsByEmail } from '../action'
import TicketComponents from '../components/TicketComponents'
import EmptyState from '../components/EmptyState'

const Page = () => {
  const { user } = useUser()
  const email = user?.primaryEmailAddress?.emailAddress
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [stats, setStats] = useState({
    totalTickets: 0,
    resolvedTickets: 0,
    pendingTickets: 0
  })

  const StatsCard = ({ title, value }: { title: string; value: number }) => (
    <div
      className="
        stat 
        bg-base-100 
        rounded-xl 
        border border-base-200 
        shadow-sm 
        p-4 
        flex-1 
        transition-all 
        duration-300 
        hover:shadow-md 
        hover:-translate-y-1 
        cursor-pointer
      "
    >
      <div className="stat-title text-sm font-medium text-gray-500">{title}</div>
      <div className="stat-value text-2xl font-bold text-accent">{value}</div>
    </div>
  )

  const fetchTicketAndStats = async () => {
    if (email) {
      const data = await get10LatsFinishedStatistique(email)
      if (data) setTickets(data)

      const statsData = await getTicketStatsByEmail(email)
      if (statsData) setStats(statsData)
    }
  }

  useEffect(() => {
    fetchTicketAndStats()
  }, [email])

  return (
    <Wrapper>
      <h1 className="text-2xl font-bold mb-6 text-center">Statistiques</h1>

      {/* ✅ Les cartes de statistiques sont alignées horizontalement sur grand écran */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 w-full">
        <StatsCard title="Total Tickets" value={stats.totalTickets} />
        <StatsCard title="Total Résolu" value={stats.resolvedTickets} />
        <StatsCard title="Total en attente" value={stats.pendingTickets} />
      </div>

      <h1 className="text-2xl font-bold mb-4">Les 10 derniers tickets servis</h1>

      {tickets.length === 0 ? (
        <EmptyState message={`Aucun service pour le moment`} IconComponents="Bird" />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {tickets.map((T, index) => {
            const totalWaitTime = tickets
              .slice(0, index)
              .reduce((acc, prevTI) => acc + prevTI.avgTime, 0)

            return (
              <TicketComponents
                key={T.id}
                ticket={T}
                totalWaitTime={totalWaitTime}
                index={index}
              />
            )
          })}
        </div>
      )}
    </Wrapper>
  )
}

export default Page
