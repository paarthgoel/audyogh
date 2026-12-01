export interface PropertiesDataInterface {
  _id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  address: string;
  lat: number;
  lng: number;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  mainImage: string;
  isReadyToPublish: boolean;
  isBestSeller: boolean;
  postedData: string;
  parkArea: number;
  parkAreaUnit: string;
  parkType: string[];
  images: string[];
  amenities: {
    _id: string;
    name: string;
    icon: string;
    description: string;
  }[];
  details: {
    [key: string]: number | string | boolean;
  };
}
