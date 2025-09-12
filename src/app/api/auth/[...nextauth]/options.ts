import  { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import type { JWT } from "next-auth/jwt";
import type { Session, User } from "next-auth";



export const authOptions: NextAuthOptions = {
    providers:[
        CredentialsProvider({
            id:"credentials",
            name:"Credentials",
            credentials:{
                email:{label:"Email",type:"email", },
                password:{label:"Password",type:"password", }
                
            },
            async authorize(credentials:any): Promise<any>{
                await dbConnect();
                try {
                  const user =   await UserModel.findOne({
                         $or:[
                            {email:credentials.identifier},
                            {username:credentials.identifier}
                         ]
                    
                    })
                    if(!user){
                        throw new Error("No user found with the given email");
                    }
                    if(!user.isverified){
                        throw new Error("Please verify your email to login");
                    }

                  const isPasswordCorrect =   await bcrypt.compare(credentials.password,user.password);
                  if(isPasswordCorrect){
                    return user
                  }

                    
                    
                } catch (error:any) {
                    throw new Error(error);
                    
                }

            }
            
        })
    ],
    callbacks: {
        async jwt({ token, user }: { token: JWT; user?: User }) {
            if (user) {
                token.id = user.id?.toString();
                token.username = user.username;
                token.isAcceptingMessages = user.isAcceptingMessages;
                token.isverified = user.isverified;
            }
            return token;
        },
        async session({ session, token }: { session: Session; token: JWT }) {
            if (token) {
                session.user.id = token.id;
                session.user.username = token.username;
                session.user.isAcceptingMessages = token.isAcceptingMessages;
                session.user.isverified = token.isverified;
            }
            return session;
        }
    },

    pages:{
        signIn:"/sign-in",
    },
     session:{
        strategy:"jwt",
     },


        secret:process.env.NEXTAUTH_SECRET,
}