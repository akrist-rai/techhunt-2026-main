import { auth } from "@/lib/server/auth";
import { getOtp } from "@/actions/getOtp";
import RasputinClient from "@/components/rasputin-client";

export default async function Rasputin() {
  await auth(); // Ensure user is authenticated
  const otpResult = await getOtp();

  return <RasputinClient initialOtpData={otpResult} />;
}
