import { Ticket as TicketCompany } from "./app/generated/prisma";

export type Ticket = TicketCompany & {
    serviceName: string;
    avgTime:number
}