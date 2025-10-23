"use server"

import { error } from "console"
import prisma from "./lib/prisma"
import { Ticket } from "lucide-react"




export async function checkUser(email: string, name: string) {

    if(!email) return

    try {

        const existeUser = await prisma.company.findUnique({
            where:{
                email:email
            }
        })

        if(!existeUser && name) {
            await prisma.company.create({
               data: {
                email,
                name
               }
            })
        }

    } catch(error) {
        console.error(error)

    } finally {

    }

}
  

export async function createService(email:string, serviceName: string, avgTime:number) {

    if(!email || !serviceName || avgTime == null)  return

    try {

        const existeCompany = await prisma.company.findUnique({
            where : {
                email:email
            }
        })

        if(existeCompany) {
            const newService =  await prisma.services.create({
                data: {
                    name:serviceName,
                    avgTime:avgTime,
                    companyId:existeCompany.id
                }
            })
        }
        
    } catch (error) {
        console.error(error)
        
    }





    
}


export async function getServiceByEmail(email:string) {
    if(!email) return


    try {

        const company = await prisma.company.findUnique({
            where: {
                email:email
            }
        })

        if(!company) {
            throw new Error('Aucune entreprise trouvée avec cet email')
        }

        const services = await prisma.services.findMany({
            where: {
                companyId: company.id
                
            },
            include:{ company:true }
        })

        return services
        
    } catch (error) {
        console.error(error);
        
    }

}


export async function deleteServicesByid(serviceId: string){

    if(!serviceId) return

    try {

        const service = await prisma.services.findUnique({
            where: {
                id:serviceId
            }
        })

        await prisma.services.delete({
            where: {
                id:serviceId
            }
        })

    } catch(error) {
        console.error(error)

    }

}



export async function getCompanypageName(email: string) {

    try {

        const company = await prisma.company.findUnique({
            where: {
                email:email
            },
            select: {
                pageName:true
            }
        })

        if(company) {
            return company.pageName
        }

    } catch(error) {
        console.error(error)

    }

}


export async function savePageName(email:string, pageName:string) {

    try {
        const company = await prisma.company.findUnique({
            where: {
                email:email
            }
        })

        await prisma.company.update({
            where: {
                email
            },
            data:{pageName}
        })
        
    } catch (error) {
        console.error(error)
        
    }


}



export async function getServiceByName(pageName: string) {

    try {

        const company = await prisma.company.findMany({
            where: {
                pageName: pageName
            }
        })

        if(!company) { 
            throw new Error(`Aucune entreprise avec le nom : ${pageName}`)

        }

        const services = await prisma.services.findMany({
            where: {companyId: company?.id},
            include: {
                company:true
            }

        })

        return services

        
    } catch (error) {

        console.error(error)
        
    }
    
}


export async function createTicket(serviceId: string, namecomplete:string, CompanypageName:string ) {

try {

      if(!CompanypageName || CompanypageName.trim() === "") {
            throw new Error('le nom de la page est vide ou invalide')
        }


    const company = await prisma.company.findUnique({
      

        where: {
            pageName:CompanypageName
        },
        include:{
            services: { where: { id:serviceId}}
        }
    })

    if(!company) {
        throw new Error(`Aucune entreprise trouvée avec le nom de page :${CompanypageName}`)
    }
    

    const ticketnum = `A${Math.floor(Math.random() * 1000 )}`


    const ticket = await prisma.ticket.create({
        data: {
            serviceId,
            nameComplete:namecomplete,
            num:ticketnum,
            status: 'PENDING'
            
        }
    })
    console.log("Ticket creer avec succès : ", ticket)

    return ticketnum
} catch (error) {
    //console.error("Erreur dans createTicket", error)
    throw new Error('Erreur lord de la creation')
    
}
}


export async function getAllTickets(email: string) {

    try {

        const company = await prisma.company.findUnique({
            where: {
                email:email
            },
            include:{
                services: {
                    include:{
                        tickets:{
                            where: {
                                status:{
                                    in:['PENDING', 'CALL', 'IN_PROGRESS'] 
                                }
                            },

                            orderBy: {
                                createAt:"asc",
                            },

                            include:{
                                post:true

                            }
                        }
                    }
                }
            }
    })

    if(!company) {
        throw new Error(`Aucune entreprise trouvée avec ce nom de page : ${email}`)
        //console.log('Aucune entrepise trouvée avec ce email')
    }

    //console.log('company', company)

    // console.log("Services trouvés :", company.services.length);
    //     company.services.forEach((service) => {
    //     console.log("Service:", service.name, "Tickets:", service.tickets.length);
    //     });



    let pendingTickets = company.services.flatMap((service) => {
        return service.tickets.map((ticket) => ({
            ...ticket,
            serviceName:service.name,
            avgTime:service.avgTime,
        }))
    })
    //console.log('Total ticket en attente est :', pendingTickets.length)
     pendingTickets = pendingTickets.sort((a,b) => 
        new Date(a.createAt).getTime() - new Date(b.createAt).getTime()
     )

     return pendingTickets

    } catch (error) {
        throw new Error('Erreur lors de la récupération des tickets')
        //console.error(error)

    }

}


export async function getTicketNum(ticketnums: string[]) {

    try {
        const ticket = await prisma.ticket.findMany({
            where :{
                num: {
                    in: ticketnums
                }
            }, orderBy: {
                createAt:'asc'
            },
            include: {
                service:true,
                post:true
            }
        })

        if(ticket.length === 0) {
            console.error('Aucun ticket trouvé');
        }

        return ticket.map(ticket => ({
            ...ticket,
            serviceName: ticket.service.name,
            avgTime: ticket.service.avgTime,
        }))
        
    } catch (error) {
        console.error(error)
        throw error ;
        
    }


}


export async function createPost(email:string, postName:string) {

    try {

        const Company = await prisma.company.findUnique({
            where : {
                email:email
            }

        })

        if(!Company) {
            throw new Error("Aucune entreprise trouvée avec cet email")
        }

        const newPost = await prisma.post.create({
            data: {
                name:postName,
                companyId:Company.id
            }
        })

         console.log(newPost)
        return newPost
       
        
    } catch (error) {
        console.error(error)
        throw  Error
        
    }


}


export async function deletePoste(postId:string) {

    try {

        await prisma.post.delete({
            where : {
                id:postId
            }
        })
        
    } catch (error) {
        console.error(error)
        
    }
    
}

export async function getAllCompanyPost(email: string) {

    try {

        const company = await prisma.company.findUnique({
            where : {
                email:email
            }
        })

        if(!company) {
            throw new Error('Aucune entreprise trouve avec ce mail')
        }


        const Posts = await prisma.post.findMany({
            where: {
                companyId: company.id 
            },

            include : {
                company: true
            }
        })


        return Posts 
        
    } catch (error) {
        console.error(error)      
    }

}


export async function getPostById(postid: string) {

  try {

      const post = await prisma.post.findUnique({
        where:{ id:postid},
        select: {
            name:true
        }
    })

    if(post) {
        return post.name
    } else {

        throw new Error('Poste non trouvé')
    }
    
  } catch (error) {
    console.error(error)
    
  }

}


export async function getLastTicketByEmail(email :string, idPost: string ) {

    try {

        //console.log(" email =", email, "idPost =", idPost);


        const existingTicket = await prisma.ticket.findFirst({

            where : {
                postId:idPost,
                status: { 
                    in: ["CALL", "IN_PROGRESS"]
                 }
            }, orderBy : {
                createAt:'desc'
            },

            include: {
                service:true, post: true
            }
        })

        if(existingTicket && existingTicket.service) {
          return {

            ...existingTicket,
            serviceName: existingTicket.service.name,
            avgTime: existingTicket.service.avgTime


          }

        }

        const newTicket = await prisma.ticket.findFirst({

            where : {
                //postId:idPost,
                status: "PENDING" ,
                service: { company: { email: email } }
            },

             orderBy : {
                createAt:'asc'
            },

            include: {
                service:true, post: true
            }
        })

          console.log('newTicket', newTicket)

        if(!newTicket || !newTicket?.service) return null

        const post = await prisma.post.findUnique({
            where: {id: idPost }
        })

        if(!post) {
            console.log(`Aucun poste trouvé pour l'id: ${idPost}`)
            return null
        }

        const updateTicket = await prisma.ticket.update({
            where : {
                id:newTicket.id
            },
            
            data: {

                status: "CALL",
                postId:post.id,
                postName:post.name
            }, 
            include: {
                service: true
            }
        })

        console.log('updateTicket', updateTicket)

        return {
            ...updateTicket,
            serviceName: updateTicket.service.name,
            avgTime: updateTicket.service.avgTime

        }
        
    } catch (error) {

        console.error(error)
        return null
        
    }

}

export async function updateTicketStatus(ticketId: string, newStatus:string) {

    try {

        await prisma.ticket.update({
            where: {
                id:ticketId,
            }, data: {
                status:newStatus,
            }
        })
        
    } catch (error) {

        console.error(error)
        
    }
}


export async function get10LatsFinishedStatistique( email: string) {

    try {

        const tickets = await prisma.ticket.findMany({
            where: {
                status: 'FINISHED',
                service:{ company: { email: email } }
            }, orderBy : { createAt: "desc" },
            take: 10,
            include: { service: true, post:true}

        })

        return tickets.map((ticket => ({
            ...ticket,
            serviceName:ticket.service?.name,
            avgTime: ticket.service?.avgTime,
            
        })))
        
    } catch (error) {

        console.error(error)
        
    }
}

export async function getTicketStatsByEmail(email: string) {

   try {

     const tickets = await prisma.ticket.findMany({

        where : {
            
            service: { company: { email: email } }
            
        }
    })

    const totalTickets = tickets.length
    const resolvedTickets = tickets.filter(tickets => tickets.status === 'FINISHED').length
    const pendingTickets = tickets.filter(ticket => ticket.status === 'PENDING').length


    return  {
        totalTickets,
        resolvedTickets,
        pendingTickets
    }
    
   } catch (error) {
    console.error(error)

    return {

        totalTickets : 0,
        resolvedTickets:0,
        pendingTickets:0
        
    }
    
   }
}

