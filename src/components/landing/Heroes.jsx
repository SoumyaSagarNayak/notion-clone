export const Heroes = () => {
  return (
    <div className="flex max-w-5xl flex-col items-center justify-center">
      <div className="flex items-center gap-4">
        <div className="relative h-60 w-60 sm:h-80 sm:w-80 md:h-96 md:w-96">
          <img
            src="/idea.svg"
            className="object-contain size-full dark:hidden"
            alt="Idea"
          />
          <img
            src="/idea-dark.svg"
            className="hidden object-contain size-full dark:block"
            alt="Idea"
          />
        </div>
        <div className="relative hidden h-100 w-100 md:block">
          <img
            src="/team.svg"
            className="object-contain size-full dark:hidden"
            alt="Team"
          />
          <img
            src="/team-dark.svg"
            className="hidden object-contain size-full dark:block"
            alt="Team"
          />
        </div>
      </div>
    </div>
  );
};
export default Heroes;
