import { Link } from "@nextui-org/react";

const Breadcrumb = ({ crumbs }) => (
    <nav aria-label="breadcrumb">
      <ol className="flex space-x-2 text-sm text-gray-500">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <li key={index} className="flex items-center">
              {!isLast ? (
                <>
                  <Link href={crumb.path} className="text-gray-800 hover:text-gray-900 capitalize">
                    {crumb.label}
                  </Link>
                  <span className="mx-2 text-gray-400">/</span>
                </>
              ) : (
                <span className="font-medium text-gray-700 capitalize">{crumb.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );

  export default Breadcrumb;