"use client"

import React, { useEffect, useState } from "react";
import Wrapper from "../components/wrapper";
import { useUser } from "@clerk/nextjs";
import { createService, deleteServicesByid, getServiceByEmail } from "../action";
import { Ticket } from "../generated/prisma";
import { Services } from "../generated/prisma";
import { Clock, ClockArrowUp, Trash } from "lucide-react";
import EmptyState from "../components/EmptyState";

const Page = () => {
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;

  const [serviceName, setServiceName] = useState("");
  const [avgTime, setAvgTime] = useState(0);
  const [loading, setLoading] = useState<boolean>(false)
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [services, setservices] = useState<Services[]>([])

 useEffect(() => {
    FetchService()

  }, [email])
  

  if (!user) return <p>Chargement utilisateur...</p>;

  async function handleCreateService() {

    if (serviceName && avgTime > 0 && email) {
      try {
        await createService(email, serviceName, avgTime);
        setAvgTime(0);
        setServiceName('');
        FetchService();
      } catch (error) {
        console.error(error);
      }
    }
  }


  const handleDeleteClick = async (serviceId: string) => {

    const confirmation = window.confirm('Voulez vous vraiment supprimer ce service ? Tous les Ticket associer serint également supprimer.')

    if(confirmation) {
      try{

        await deleteServicesByid(serviceId)
        FetchService()

      } catch(error) {
        console.error(error)

      }
    }


  }

 

  async function FetchService() {

    setLoading(true)
    if(email) {

      try {
        const service = await getServiceByEmail(email)
        if(service) {
          setservices(service)
        }
        setLoading(false)
      } catch (error) {
        console.error(error)
        
      }
    }
  }
  
  return (
    <Wrapper>
      <div className="flex w-full flex-col md:flex-row">
        <div className="space-y-2 md:w-1/4 w-full">
          <span className="label-text">Nom du service</span>
          <input
            type="text"
            className="input input-bordered input-sm w-full"
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
          />

          <span className="label-text">Temps moyen du service</span>
          <label className="input input-bordered flex items-center gap-2">
            <ClockArrowUp className="w-4 h-4" />
            <input
              type="number"
              className="grow"
              placeholder="20min"
              value={avgTime}
              onChange={(e) => setAvgTime(Number(e.target.value))}
            />
          </label>

          <button
            className="btn btn-sm btn-accent mt-4"
            onClick={handleCreateService}
          >
            Nouveau
          </button>
        </div>


         <div className="mt-4 md:ml-4 md:w-3/4 md:border-1 border-base-200 pl-4 w-full">
          <h3 className="fint-semibold">Liste des services</h3>

          {loading ? (
            <div className="flex justify-center items-center w-full">

              <span className="loading loading-spinner loading-xs"></span>
            </div>
          ) : services.length === 0 ? (
            <EmptyState message={`Aucun service Pour le moment`} IconComponents="Telescope" sm={false} />
          ) : (
            <div>
              <div className="overflow-x-auto">
                <table className="table w-fit">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Nom du service</th>
                    <th>Temps Moyen</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>

                  { services.map((service, index) => (

                  <tr key={service.id}>
                    <th>{index + 1}</th>
                    <td> {service.name} </td>
                    <td className="flex items-center"> <Clock className="w-4 h-4 mr-1" /> {service.avgTime} min </td>
                    <td>
                     <button className="btn btn-xs btn-error" onClick={() => handleDeleteClick(service.id)}>
                       <Trash className="w-4 h-4" />
                     </button>
                    </td>
                  </tr>

                  )) }
                 
              
                </tbody>
                </table>

              </div>

            </div>
          )
        }
        </div>


      </div>


     



    </Wrapper>
  );
};

export default Page;



