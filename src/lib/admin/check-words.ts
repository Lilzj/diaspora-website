/**
 * What a check is about, in words: the platform sends names for its own use.
 *
 * <p>
 * Kept apart from <code>trust.ts</code>, which may only run on the server, because nothing here asks the platform
 * for anything.
 * </p>
 */

/**
 * `VerificationType`: all sixteen, and what each one is a claim about. The backend's list is `TrustEnums.cs`, and a
 * kind that is missing here still shows, by its own name, but the queue cannot be narrowed to it.
 */
export const VERIFICATION_TYPES = [
  { value: 'Diaspora', label: 'Diaspora eligibility', blurb: 'Nationality differs from country of residence — the core check.' },
  { value: 'Identity', label: 'Identity', blurb: 'Government ID plus a biometric selfie match.' },
  { value: 'Residence', label: 'Proof of address', blurb: 'An address, distinct from country-level residency.' },
  { value: 'Country', label: 'Country residency', blurb: 'Residency in a specific country community.' },
  { value: 'Professional', label: 'Professional', blurb: 'A professional credential or employment.' },
  { value: 'Employment', label: 'Employment', blurb: 'An employment letter or contract.' },
  { value: 'Business', label: 'Business', blurb: 'Business registration.' },
  { value: 'Organization', label: 'Organisation', blurb: "A community organisation's legitimacy." },
  { value: 'Embassy', label: 'Embassy', blurb: 'An embassy or consulate endorsement.' },
  { value: 'CommunityGuide', label: 'Community guide', blurb: 'Whether somebody may guide a community.' },
  { value: 'Contributor', label: 'Contributor', blurb: 'The right to publish guides.' },
  { value: 'PageName', label: 'The name on a page', blurb: "Whether the name on a landlord's or a seller's page may stand beside a badge." },
  { value: 'HousingListing', label: 'A home', blurb: "Whether one home is its landlord's to let." },
  { value: 'MarketplaceListing', label: 'An item for sale', blurb: "Whether one item is its seller's." },
  { value: 'Phone', label: 'Phone', blurb: 'Phone possession. Owned by Identity, mirrored here.' },
  { value: 'Email', label: 'Email', blurb: 'Email possession. Owned by Identity, mirrored here.' },
] as const;

/** `EstateAgent` → `Estate agent`, for a name that has no words of its own here. */
export function humanise(value: string): string {
  const spaced = value.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/** The kind of a check, as a queue names it. */
export function checkLabel(type: string): string {
  return VERIFICATION_TYPES.find((kind) => kind.value === type)?.label ?? humanise(type);
}

/** Whether a check is about a page and not about the member: it gives them no badge, no tier and no points. */
export function isAboutAPage(type: string): boolean {
  return ['HousingListing', 'MarketplaceListing', 'PageName'].includes(type);
}

/** The title of a check's own page. */
export function checkTitle(type: string): string {
  const label = checkLabel(type);
  return isAboutAPage(type)
    ? `Verification of ${label.charAt(0).toLowerCase()}${label.slice(1)}`
    : `${label} verification`;
}

/** Documents whose own name does not say what they are. */
const DOCUMENTS: Record<string, string> = {
  AgreementAllowingLetting: 'Agreement that allows them to let the home',
  OwnerOnlyTaxBill: 'Bill for a tax that only owners pay',
  ProofOfOwnership: 'Receipt or registration certificate',
  SerialNumberPhoto: 'Photo of the serial number',
};

export function documentLabel(type: string): string {
  return DOCUMENTS[type] ?? humanise(type);
}

/** `TrustVerificationSubjectTypes`: what a check that is not about the member is about. */
const SUBJECTS: Record<string, string> = {
  LandlordProfile: "A landlord's page",
  SellerProfile: "A seller's page",
  HousingListing: 'A home',
  MarketplaceListing: 'An item for sale',
  Organization: 'An organisation',
  Provider: 'A service provider',
  ProviderCertification: 'A credential of a service provider',
};

export function subjectLabel(type: string): string {
  return SUBJECTS[type] ?? humanise(type);
}

/** The words for each name that a module gives a detail. */
const DETAILS: Record<string, string> = {
  accommodationType: 'Kind of home',
  authorId: 'Author',
  authorityType: 'Kind of authority',
  categoryKey: 'Category',
  certificationId: 'Credential',
  certificationIssuer: 'Issued by',
  certificationName: 'Name of the credential',
  certificationReference: "Issuer's reference",
  countryCode: 'Country',
  employerId: 'Employer',
  employerName: "Employer's name",
  evidenceCount: 'Files sent',
  guideId: 'Guide',
  jobTitle: 'Job title',
  kind: 'What is claimed',
  landlordId: 'Landlord',
  landlordKind: 'Kind of landlord',
  landlordName: "Landlord's name",
  language: 'Language',
  legalName: 'Registered name',
  listingTitle: 'Title',
  memberCount: 'Members',
  name: 'Name',
  neighborhood: 'Neighbourhood',
  organizationName: "Organisation's name",
  organizationType: 'Kind of organisation',
  organizationTypeKey: 'Kind of organisation',
  providerId: 'Service provider',
  providerName: "Provider's name",
  providerType: 'Kind of provider',
  registrationJurisdiction: 'Registered in',
  registrationNumber: 'Registration number',
  sellerId: 'Seller',
  sellerKind: 'Kind of seller',
  sellerName: "Seller's name",
  shownAs: 'Name on the page',
  slug: 'Address of the page',
  subjectId: 'Identifier',
  subjectKind: 'What it is',
  taxIdentifier: 'Tax number',
  title: 'Title',
  version: 'Version',
  website: 'Website',
};

/** Details whose value is one of the platform's own names, such as `EstateAgent`. */
const NAMED_VALUES = [
  'authorityType',
  'kind',
  'landlordKind',
  'organizationType',
  'providerType',
  'sellerKind',
  'subjectKind',
];

export interface SubjectDetail {
  key: string;
  label: string;
  value: string;
}

/**
 * What each module sends about a page, always and sometimes. The platform sorts them by name, so each list is in order.
 *
 * <p>
 * From the modules' own classes in the backend: `HousingTrustVerificationProvider`,
 * `MarketplaceTrustVerificationProvider`, `CommunityLifeTrustProvider`, `TrustProviderVerificationProvider`,
 * `TrustGuideVerificationProvider`, `TrustAuthorityVerificationProvider` and `JobTrustVerificationProvider`.
 * </p>
 */
const SENT: { always: string[]; sometimes: string[] }[] = [
  { always: ['landlordKind', 'landlordName', 'slug'], sometimes: ['providerId', 'registrationNumber', 'shownAs'] },
  { always: ['sellerKind', 'sellerName', 'slug'], sometimes: ['providerId', 'registrationNumber', 'shownAs'] },
  {
    always: ['accommodationType', 'landlordId', 'landlordName', 'listingTitle', 'slug'],
    sometimes: ['neighborhood'],
  },
  { always: ['categoryKey', 'listingTitle', 'sellerId', 'sellerName', 'slug'], sometimes: [] },
  {
    always: ['countryCode', 'memberCount', 'organizationName', 'organizationTypeKey', 'slug'],
    sometimes: ['legalName', 'registrationNumber'],
  },
  {
    always: ['kind', 'providerId', 'providerName', 'providerType'],
    sometimes: [
      'certificationId',
      'certificationIssuer',
      'certificationName',
      'certificationReference',
      'legalName',
      'registrationJurisdiction',
      'registrationNumber',
      'taxIdentifier',
    ],
  },
  {
    always: ['authorId', 'categoryKey', 'guideId', 'language', 'slug', 'title', 'version'],
    sometimes: ['countryCode'],
  },
  {
    always: ['authorityType', 'countryCode', 'evidenceCount', 'name', 'subjectId', 'subjectKind'],
    sometimes: ['website'],
  },
  { always: ['employerName', 'organizationType', 'slug'], sometimes: ['registrationNumber'] },
  { always: ['employerId', 'jobTitle', 'slug'], sometimes: [] },
];

/** Divides the text before the given names, or answers null when they do not come in order and once each. */
function divide(text: string, names: string[]): { key: string; value: string }[] | null {
  const parts: { key: string; value: string }[] = [];

  for (const part of text.split('; ')) {
    const at = part.indexOf('=');
    const key = part.slice(0, Math.max(at, 0));
    const last = parts.at(-1);

    if (names.includes(key)) {
      if (last && last.key >= key) return null;
      parts.push({ key, value: part.slice(at + 1) });
    } else if (last) {
      last.value += `; ${part}`;
    } else {
      return null;
    }
  }

  return parts;
}

/**
 * Divides `subjectDetails`, one text of `name=value` pairs with "; " between them.
 *
 * <p>
 * <b>Members write some of the values</b>, such as the title of a home, and nothing marks a "; " or a "=" that is
 * theirs. So the text is divided only before the names that one module sends, and only when they come in order and once
 * each. Anything else could be a value that looks like a pair, and a reviewer must not read it as one: then the answer
 * is null, and the page shows the text as it came.
 * </p>
 */
export function subjectDetailsOf(text: string): SubjectDetail[] | null {
  for (const { always, sometimes } of SENT) {
    const parts = divide(text, [...always, ...sometimes]);

    if (parts && always.every((name) => parts.some((part) => part.key === name))) {
      return parts.map(({ key, value }) => ({
        key,
        label: DETAILS[key] ?? humanise(key),
        value: NAMED_VALUES.includes(key) ? humanise(value) : value,
      }));
    }
  }

  return null;
}
