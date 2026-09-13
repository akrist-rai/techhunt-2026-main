import { auth } from "@/functions/auth";
import { getOtp } from "@/actions/getOtp";
import RasputinClient from "@/components/rasputin-client";

export default async function Rasputin() {
  await auth(); // Ensure user is authenticated
  const otpResult = await getOtp();

  return (
    <div className="w-full min-h-full flex items-center justify-center p-6 md:p-8">
      <RasputinClient initialOtpData={otpResult} />
    </div>
  );
}
