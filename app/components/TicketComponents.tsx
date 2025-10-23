import { Ticket } from "@/type";
import { Loader } from "lucide-react";
import React, { useEffect, useState } from "react";

interface TicketComponentsProps {
  ticket: Ticket;
  index?: number;
  totalWaitTime?: number;
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "IN_PROGRESS":
      return <div className="badge badge-primary">En cours de traitement</div>;
    case "PENDING":
      return <div className="badge badge-warning">En attente</div>;
    case "CALL":
      return <div className="badge badge-info animate-pulse">C’est votre tour !</div>;
    case "FINISHED":
      return <div className="badge badge-success">Servi</div>;
    default:
      return <div className="badge badge-neutral">Statut inconnu</div>;
  }
};

const TicketComponents: React.FC<TicketComponentsProps> = ({
  ticket,
  index,
  totalWaitTime = 0,
}) => {
  const [formatTotalWaitTime, setFormatTotalWaitTime] = useState<string>("");

  useEffect(() => {
    const totalHour = Math.floor(totalWaitTime / 60);
    const totalMinute = totalWaitTime % 60;
    setFormatTotalWaitTime(`${totalHour}h ${totalMinute}min`);
  }, [totalWaitTime]);

  return (
    <div className="border border-base-200 rounded-2xl p-5 shadow-sm bg-base-100 hover:shadow-md transition-shadow duration-300">
      {/* Ticket Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="badge badge-accent text-lg font-bold">#{ticket.num}</span>
          <span className="text-xl font-semibold">{ticket.serviceName}</span>
          {ticket.avgTime && (
            <span className="badge badge-outline ml-2">{ticket.avgTime} min</span>
          )}
        </div>
        <div className="text-sm text-gray-400 mt-2 md:mt-0">
          Ticket #{(index ?? 0) + 1}
        </div>
      </div>

      {/* Status + Post */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-2">
        <div className="flex flex-col w-fit">
          {getStatusBadge(ticket.status)}
          <div className="text-sm text-gray-300 mt-1 flex items-center gap-1">
            {ticket.postName ? (
              <span className="capitalize">{ticket.postName}</span>
            ) : (
              <Loader className="w-4 h-4 animate-spin text-gray-400" />
            )}
          </div>
        </div>

        <div className="font-semibold text-base capitalize">{ticket.nameComplete}</div>
      </div>

      {/* Timeline Section */}
      {!["IN_PROGRESS", "FINISHED"].includes(ticket.status) && (
        <div className="mt-4 border-t border-base-300 pt-3">
          <span className="badge badge-accent badge-outline mb-2">Temps d’attente</span>
          <ul className="timeline timeline-vertical lg:timeline-horizontal w-full">
            <li>
              <div className="timeline-start text-xs text-gray-400">
                {new Date(ticket.createAt || "").toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
              <div className="timeline-middle">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  className="h-5 w-5 text-accent"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="timeline-end timeline-box bg-base-200 text-sm font-medium">
                {formatTotalWaitTime}
              </div>
              <hr />
            </li>
            <li>
              <hr />
              <div className="timeline-start text-xs text-gray-400">
                {new Date().toLocaleTimeString("fr-FR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </div>
              <div className="timeline-middle">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="currentColor"
                  className="h-5 w-5 text-success"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="timeline-end timeline-box bg-base-200 text-sm font-medium">
                {ticket.status === "CALL" ? "Appel imminent" : "En attente..."}
              </div>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default TicketComponents;
