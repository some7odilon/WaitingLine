
"use client";

import Wrapper from "./components/wrapper";
import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { getAllTickets, getServiceByEmail } from "./action";
import { Ticket } from "@/type";
import EmptyState from "./components/EmptyState";
import TicketComponents from "./components/TicketComponents";

export default function Home() {
  const [loading, setLoading] = useState<boolean>(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [countdown, setCountDown] = useState<number>(5)

  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  async function FetchTickets() {
    if (!email){
      console.log("Email non disponible Disponible")
      return
    }

     setLoading(true)

    // console.log("Appel de getAllTicket avec email", email)

      try {
        const FetchedTickets = await getAllTickets(email)

        if(FetchedTickets) {
          setTickets(FetchedTickets)
        // console.log("📦 Données reçues de getAllTickets:", FetchedTickets);
        // console.log("📊 Type de données:", typeof FetchedTickets);
        // console.log("🔢 Est un tableau?", Array.isArray(FetchedTickets));
        }

      } catch (error) {
        console.error(error)
        
      }

  }

  useEffect(() => {
    if (email) FetchTickets();
  }, [email]);


  useEffect(() => {
    const handleCountdownAndRefresh = () => {
      if(countdown === 0) {
        FetchTickets()
        setCountDown(5)
      } else {
        setCountDown((prevCountdown) => prevCountdown - 1)
      }
    }

    const timeout = setTimeout(handleCountdownAndRefresh, 1000)
    return () => clearTimeout(timeout)

    

  }, [countdown])

  return (
    <Wrapper>

      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Vos Tickets</h1>
        <div className="flex items-center">
          <span className="relative flex size-3">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/30 opacity-75"></span>
          <span className="relative inline-flex size-3 rounded-full bg-accent "></span>
      </span>
          <div>
            ({countdown}s)
          </div>

        </div>
      
      </div>

    { tickets.length === 0 ? (
       <EmptyState message={`Aucun service Pour le moment`} IconComponents="Bird" />
    ) : (
     <div className=" grid grid-cols-1 gap-4">

    {tickets.map((T, index) => {

      const totalWaitTime = tickets.slice(0, index).reduce((acc, prevTI) => acc + prevTI.avgTime, 0)

        return(

           <TicketComponents 
          key={T.id}
          ticket={T}
          totalWaitTime={totalWaitTime}
          index={index}

        />
          
        )
      
      })}

     </div>
    ) }
    </Wrapper>
  );
}
