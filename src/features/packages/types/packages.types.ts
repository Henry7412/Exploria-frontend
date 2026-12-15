export type LandingPackage = {
  _id: string;
  name: string | null;
  amount: number;
  credits: number;
  coin: "PEN" | string;
  disable?: boolean;
};

export type LandingPackagesResponse = {
  items: LandingPackage[];
};

export type CreditsRequestPayload = {
  package: string;
};

export type CreditsRequestResponse = {
  orderCode: string;
};
