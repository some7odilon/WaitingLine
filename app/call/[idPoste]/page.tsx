"use client";

import { getLastTicketByEmail, getPostById, updateTicketStatus } from "@/app/action";
import EmptyState from "@/app/components/EmptyState";
import TicketComponents from "@/app/components/TicketComponents";
import Wrapper from "@/app/components/wrapper";
import { Ticket } from "@/type";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { use, useEffect, useState } from "react";

const Page = ({ params }: { params: Promise<{ idPoste: string }> }) => {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  const resolved = use(params);

  const [tickets, setTickets] = useState<Ticket | null>(null);
  const [updatePost, setUpdatePost] = useState<string>("");
  const [idPoste, setIdPoste] = useState<string | null>(null)
  const router = useRouter()

  const getData = async () => {
    try {
      if (email && resolved.idPoste) {
        const data = await getLastTicketByEmail(email, resolved.idPoste);

      
          setTickets(data);
          setIdPoste(resolved.idPoste)
        

        const postName = await getPostById(resolved.idPoste);
        if (postName) setUpdatePost(postName);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getData();
  }, [email, resolved.idPoste]);


  const handleStatusChange = async (ticketId: string, newStatus : string ) => {


    try {

      await updateTicketStatus(ticketId, newStatus)

      if (newStatus === 'FINISHED') {
          router.push( `/Postes/${idPoste}`)
      } 

      else {
        getData()
      }
      
    } catch (error) {
      console.error(error)
      
    }
  }

  return (
    <Wrapper>

      <div className="mb-4">

        <h1 className="text-2xl font-bold">
            <span>Post</span>{" "}
            <span className="badge badge-accent">
              {updatePost || "Aucun poste"}
            </span>
          </h1>

          <Link href={`/Postes/${idPoste}`} className="btn mt-4 btn-sm">
            Retour
          </Link>

      </div>


      {tickets ? (
         <div className="mb-4">
          <div className="mt-6 grid gap-4">
            
              <TicketComponents  ticket={tickets} />
            <div>
              { tickets.status === 'CALL' && (
                <button className=" btn btn-accent btn-outline btn-sm " onClick={() => handleStatusChange(tickets.id ,'IN_PROGRESS')}>
                  Demarrer le traitement
                </button>
              ) }
              { tickets.status === 'IN_PROGRESS' && (
                <button className=" btn btn-accent btn-outline btn-sm " onClick={() => handleStatusChange(tickets.id ,'FINISHED')}>
                 
                   Terminer le traitement
                </button>
              ) }
            </div>
          </div>

        </div>
      ) : (
        <EmptyState
          message={"Aucun ticket en attente"}
          IconComponents="UserSearch"
        />
      )}
    </Wrapper>
  );
};

export default Page;
