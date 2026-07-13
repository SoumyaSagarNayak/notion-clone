import Heading from "@/components/landing/Heading";
import Heroes from "@/components/landing/Heroes";
import Footer from "@/components/landing/Footer";

export const LandingPage = () => {
  return (
    <div className="dark:bg-dark flex min-h-full flex-col">
      <div className="flex flex-1 flex-col items-center justify-center gap-y-8 px-6 pb-10 text-center md:justify-start md:pt-16">
        <Heading />
        <Heroes />
      </div>
      <Footer />
    </div>
  );
};
export default LandingPage;
