import {clerkClient} from "@clerk/express";
import {prisma} from "../../lib/prisma.js";
export const syncUser= async (clerkId:string)=>{
    const clerkUser = await clerkClient.users.getUser(clerkId);

    const email = clerkUser.emailAddresses.find((address)=>{
        return address.id === clerkUser.primaryEmailAddressId;
    })?.emailAddress;
    if(!email){
        throw new Error("User email not found!!");
    }
    const name = [
        clerkUser.firstName,
        clerkUser.lastName
    ].filter(Boolean).join(" ");
    const user = await prisma.user.upsert({
        where: {
            clerkId
        },
        update: {},
        create: {
            clerkId,
            email,
            name: name || null
        }
    });
    return user;
}