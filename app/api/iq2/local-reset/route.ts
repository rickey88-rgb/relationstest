import { NextRequest, NextResponse } from "next/server";
/** Local review helper only. Never resets a production customer's attempt. */
export async function POST(request:NextRequest){
 const host=request.headers.get("host");
 const origin=request.headers.get("origin"),sameOrigin=origin===`http://${host}`||((origin===null||origin==="null")&&request.headers.get("sec-fetch-site")==="same-origin");
 if(process.env.NODE_ENV==="production"||process.env.VERCEL_ENV||!host||!/^127\.0\.0\.1:\d+$/.test(host)||!sameOrigin)return new NextResponse(null,{status:404});
 const result=NextResponse.redirect(new URL("/iq-test/ny/test",`http://${host}`),303);
 result.cookies.set("rv-iq2-attempt","",{path:"/",maxAge:0,httpOnly:true,sameSite:"strict"});
 return result;
}
