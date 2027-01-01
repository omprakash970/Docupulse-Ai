import "dotenv/config";
import { clerkClient } from "@clerk/express";

async function main() {
    const userId = "user_3NxlQR8awhIMBhYUvHehPRBWzw5";



    if (!process.env.CLERK_SECRET_KEY?.startsWith("sk_test_")) {
        throw new Error("Use a Clerk development instance");
    }



    const session = await clerkClient.sessions.createSession({
        userId
    });




    const token = await clerkClient.sessions.getToken(
        session.id,
        undefined,
        1800
    );

    console.log("Session token:");
    console.log(token.jwt);
}
//
main().catch((error) => {
    console.error(error.message);
});