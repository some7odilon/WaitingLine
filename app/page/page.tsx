"use client";

import {
  checkUser,
  createTicket,
  getCompanypageName,
  getServiceByName,
  getTicketNum,
} from "@/app/action";
import { Services } from "@/app/generated/prisma";
import { Ticket } from "@/type";
import { useUser } from "@clerk/nextjs";
import React, { useEffect, useState, useCallback } from "react";
import TicketComponents from "../components/TicketComponents";

const DaikiPage = ({ params }: { params: { pageName: string } }) => {
  const [pageName, setPageName] = useState<string | null>(null);
  const [services, setServices] = useState<Services[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [nameComplete, setNameComplete] = useState<string>("");
  const [ticketNums, setTicketNum] = useState<string[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [countdown, setCountDown] = useState<number>(5);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  // 1️⃣ Récupère et vérifie l'utilisateur
  useEffect(() => {
    const init = async () => {
      if (email && user?.fullName) {
        await checkUser(email, user.fullName);
        const companyPageName = await getCompanypageName(email);
        if (companyPageName) {
          setPageName(companyPageName);
        } else if (params?.pageName) {
          setPageName(params.pageName);
        }
      } else if (params?.pageName) {
        setPageName(params.pageName);
      }
    };

    init();
  }, [email, user, params?.pageName]);

  // 2️⃣ Récupère les services
  useEffect(() => {
    const fetchServices = async () => {
      if (!pageName) return;
      try {
        const servicesList = await getServiceByName(pageName);
        if (servicesList) {
          setServices(servicesList);
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des services :", error);
      }
    };

    fetchServices();
  }, [pageName]);

  // 3️⃣ Récupère les tickets depuis le localStorage au chargement
  useEffect(() => {
    const storedTicketNums = JSON.parse(localStorage.getItem("TicketNum") || "[]");
    if (storedTicketNums.length > 0) {
      setTicketNum(storedTicketNums);
      fetchTicketByIds(storedTicketNums);
    }
  }, []);

  // 4️⃣ Fonction pour récupérer les tickets par IDs
  const fetchTicketByIds = useCallback(async (ticketNums: string[]) => {
    try {
      const ticketnum = await getTicketNum(ticketNums);
      const validTicket = ticketnum?.filter(
        (ticket) => ticket.status !== "FINISHED"
      );
      const validTicketNum = validTicket?.map((ticket) => ticket.num);

      localStorage.setItem("TicketNum", JSON.stringify(validTicketNum || []));
      if (validTicket) {
        setTickets(validTicket);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des tickets:", error);
    }
  }, []);

  // 5️⃣ Countdown et rafraîchissement automatique
  useEffect(() => {
    if (ticketNums.length === 0) return;

    const timeout = setTimeout(() => {
      if (countdown === 0) {
        fetchTicketByIds(ticketNums);
        setCountDown(5);
      } else {
        setCountDown((prevCountdown) => prevCountdown - 1);
      }
    }, 1000);

    return () => clearTimeout(timeout);
  }, [countdown, ticketNums, fetchTicketByIds]);

  // 6️⃣ Soumission du formulaire
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedServiceId || !nameComplete.trim()) {
      alert("Veuillez entrer votre nom et sélectionner un service !");
      return;
    }

    setIsLoading(true);
    try {
      if (!pageName) {
        alert("Le nom de la page est introuvable.");
        return;
      }

      const ticketNum = await createTicket(
        selectedServiceId,
        nameComplete.trim(),
        pageName
      );
      
      // Réinitialiser le formulaire
      setSelectedServiceId(null);
      setNameComplete("");
      
      // Mettre à jour les tickets
      const updatedTicketNums = [...ticketNums, ticketNum];
      setTicketNum(updatedTicketNums);
      localStorage.setItem("TicketNum", JSON.stringify(updatedTicketNums));
      
      // Rafraîchir immédiatement les tickets
      await fetchTicketByIds(updatedTicketNums);
      setCountDown(5); // Reset du countdown
      
      alert(`Ticket créé avec succès : ${ticketNum}`);
    } catch (error) {
      console.error("Erreur lors de la création du ticket:", error);
      alert("Erreur lors de la création du ticket.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="px-5 md:px-[10] mt-5 mb-10">
      <h1 className="text-2xl font-bold">
        Bienvenue sur{" "}
        <span className="badge badge-accent ml-2">{pageName || "..."}</span>
      </h1>

      <div className="flex flex-col md:flex-row w-full mt-4">
        <form
          className="flex flex-col space-y-2 md:w-96"
          onSubmit={handleSubmit}
        >
          <select
            className="select w-full max-w-96"
            value={selectedServiceId || ""}
            onChange={(e) => setSelectedServiceId(e.target.value)}
            disabled={isLoading}
          >
            <option disabled value="">
              Choisissez un service
            </option>
            {services.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name} - ({service.avgTime} min)
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Quel est votre nom ?"
            className="input input-bordered w-full"
            value={nameComplete}
            onChange={(e) => setNameComplete(e.target.value)}
            disabled={isLoading}
          />

          <button 
            className="btn btn-accent w-fit" 
            disabled={isLoading}
          >
            {isLoading ? "Création..." : "Go"}
          </button>
        </form>

        <div className="w-full mt-4 md:ml-4 md:mt-0">
          <div className="flex justify-between mb-4">
            <h1 className="text-2xl font-bold">Vos Tickets</h1>
            {tickets.length > 0 && (
              <div className="flex items-center">
                <span className="relative flex size-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/30 opacity-75"></span>
                  <span className="relative inline-flex size-3 rounded-full bg-accent"></span>
                </span>
                <div>({countdown}s)</div>
              </div>
            )}
          </div>

          {tickets.length > 0 ? (
            <div className="grid grid-cols-1 gap-4">
              {tickets.map((T, index) => {
                const totalWaitTime = tickets
                  .slice(0, index)
                  .reduce((acc, prevTI) => acc + prevTI.avgTime, 0);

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
          ) : (
            <div className="text-center py-8 text-gray-500">
              Aucun ticket en cours
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DaikiPage;