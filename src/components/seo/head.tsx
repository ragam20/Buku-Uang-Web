import { Helmet } from "react-helmet-async"

type HeadProps = {
  title?: string;
  description?: string;
};
export const Head = ({ title, description }: HeadProps) => {
  return <Helmet>
    <title>{`Buku Uang ${`${!title ? "" : ` | ${title} `}`} `}</title>
    <meta name="description" content={description ?? ""} />
  </Helmet>
};
