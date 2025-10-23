
"use client";

import { getAllTickets, getPostById } from "@/app/action";
import EmptyState from "@/app/components/EmptyState";
import TicketComponents from "@/app/components/TicketComponents";
import Wrapper from "@/app/components/wrapper";
import { Ticket } from "@/type";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import React, { use, useEffect, useState } from "react";

// const Page = ({ params }: { params: Promise{ idPoste: string } }) => {
const Page = ({ params }: { params: Promise<{ idPoste: string }> }) => {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [countdown, setCountdown] = useState<number>(5);
  const [loading, setLoading] = useState<boolean>(false);
  const [idPoste, setIdPoste] = useState<string | null>(null);
  const [updatePost, setUpdatePost] = useState<string>("");
  const resolved = use(params)

  async function FetchTickets() {
    if (!email) {
      console.log("Email non disponible");
      return;
    }

    setLoading(true);
    try {
      const fetchedTickets = await getAllTickets(email);

      if (fetchedTickets) {
        setTickets(fetchedTickets);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des tickets :", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const handleCountdownAndRefresh = () => {
      if (countdown === 0) {
        FetchTickets();
        setCountdown(5);
      } else {
        setCountdown((prev) => prev - 1);
      }
    };

    const timeout = setTimeout(handleCountdownAndRefresh, 1000);
    return () => clearTimeout(timeout);
  }, [countdown]);

  const getPostName = async () => {
    try {
      const id = resolved.idPoste;
      if (id) {
        setIdPoste(id);
        const postName = await getPostById(id);
        if (postName) {
          setUpdatePost(postName);
        }
      }
    } catch (error) {
      console.error("Erreur lors de la récupération du poste :", error);
    }
  };

  useEffect(() => {
    getPostName();
  }, [params]);

  return (
    <Wrapper>
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">
          <span>Post</span>{" "}
          <span className="badge badge-accent">
            {updatePost || "Aucun poste"}
          </span>
        </h1>
        <div className="flex items-center">
          <span className="relative flex size-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/30 opacity-75"></span>
            <span className="relative inline-flex size-3 rounded-full bg-accent"></span>
          </span>
          <div className="ml-2">({countdown}s)</div>

          <Link
            href={`/call/${idPoste}`}
            className={`btn btn-sm ml-4 ${
              !updatePost ? "btn-disabled" : ""
            }`}
          >
            Appeler le suivant
          </Link>
        </div>
      </div>

      {tickets.length === 0 ? (
        <EmptyState message={`Aucun service pour le moment`} IconComponents="Bird" />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {tickets.map((T, index) => {
            const totalWaitTime = tickets
              .slice(0, index)
              .reduce((acc, prev) => acc + prev.avgTime, 0);

            return (
              <TicketComponents
                key={T.id}
                ticket={T}
                totalWaitTime={totalWaitTime}
                index={index}
              />
            );
          })}
        </div>
      )}
    </Wrapper>
  );
};

export default Page;
