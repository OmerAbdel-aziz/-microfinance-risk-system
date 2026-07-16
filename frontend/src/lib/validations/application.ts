import { z } from "zod";

export const sectors = [
  "Agriculture", "Trade", "Manufacturing", "Services", "Handicrafts", "Transport", "Education", "Health", "Other",
] as const;

export const sudanStates = [
  "Khartoum", "Al Jazirah", "River Nile", "Northern", "Kassala", "Gedaref",
  "Sennar", "Blue Nile", "White Nile", "North Kordofan", "South Kordofan",
  "West Kordofan", "North Darfur", "South Darfur", "West Darfur", "East Darfur",
  "Central Darfur", "Red Sea",
] as const;

export const fundingFormulas = ["Murabaha", "Musharakah", "Mudarabah", "Salam", "Ijarah"] as const;
export const murabahaTypes = ["Goods", "Real Estate", "Vehicles", "Equipment", "Other"] as const;

export const paymentFrequencies = [
  { value: "Monthly", monthsPerInstallment: 1 },
  { value: "Quarterly", monthsPerInstallment: 3 },
  { value: "Semi-annual", monthsPerInstallment: 6 },
  { value: "Annual", monthsPerInstallment: 12 },
] as const;

export const projectStatuses = ["Existing", "New (Under Formation)"] as const;
export const legalStatuses = ["Sole Proprietorship", "Partnership", "Limited Company", "Cooperative", "Informal"] as const;
export const premisesOwnership = ["Owned", "Rented"] as const;
export const guaranteeTypes = ["Gold", "Real Estate", "Vehicle", "Financial Papers", "Check"] as const;

const nonEmptyString = (name: string) =>
  z.string().min(1, `${name} is required`);

const numericString = (name: string) =>
  z.string().refine(
    (v) => v.trim() !== "" && !Number.isNaN(Number(v)),
    `${name} is required`
  );

export const projectInfoSchema = z.object({
  projectName: nonEmptyString("Project name").min(3, "Project name is too short"),
  sector: z.enum(sectors, { message: "Please select a sector" }),
  state: z.enum(sudanStates, { message: "Please select a state" }),
  locality: nonEmptyString("Locality"),
  area: nonEmptyString("Area"),
  description: nonEmptyString("Project description").min(10, "Please provide a clearer description (at least 10 characters)").max(1000, "Description is too long"),
  experienceYears: numericString("Years of experience").refine((v) => Number(v) >= 0, "Must be 0 or more"),
  premisesOwnership: z.enum(premisesOwnership, { message: "Please select premises ownership" }),
  projectStatus: z.enum(projectStatuses, { message: "Please select project status" }),
  legalStatus: z.enum(legalStatuses, { message: "Please select legal status" }),
  familyWorkers: numericString("Number of family workers").refine((v) => Number(v) >= 0, "Must be 0 or more"),
  externalWorkers: numericString("Number of external workers").refine((v) => Number(v) >= 0, "Must be 0 or more"),
  totalWorkers: numericString("Total number of workers"),
});

export const fundingDataSchema = z.object({
  amount: numericString("Amount").refine((v) => Number(v) >= 1000, "Minimum is 1,000 SDG").refine((v) => Number(v) <= 5000000, "Maximum is 5 million SDG"),
  fundingFormula: z.enum(fundingFormulas, { message: "Please select a financing formula" }),
  murabahaType: z.enum(murabahaTypes, { message: "Please select Murabaha type" }),
  installmentCount: numericString("Number of installments").refine((v) => Number(v) >= 1, "Must be at least 1").refine((v) => Number(v) <= 60, "Maximum is 60 installments"),
  paymentFrequency: nonEmptyString("Payment frequency"),
  fundingPeriod: z.string().optional().default(""),
});

export const guaranteeDataSchema = z.object({
  guaranteeType: z.enum(guaranteeTypes, { message: "Please select guarantee type" }),
  guaranteeValue: numericString("Guarantee value").refine((v) => Number(v) > 0, "Guarantee value is required"),
  guaranteeDocument: nonEmptyString("Guarantee document number or description"),
});

export const applicationFormSchema = z.object({
  projectInfo: projectInfoSchema,
  fundingData: fundingDataSchema,
  guaranteeData: guaranteeDataSchema,
});

export type ApplicationFormValues = z.infer<typeof applicationFormSchema>;
