export const Heroes = () => {
  return (
    <div className="flex max-w-5xl flex-col items-center justify-center">
      <div className="flex items-center">
        <div className="relative h-75 w-75 sm:h-87.5 sm:w-87.5 md:h-100 md:w-100">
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
