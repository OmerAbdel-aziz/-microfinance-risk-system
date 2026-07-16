interface Employee {
  national_id: string;
  name: string;
  employee_id: string;
  department: string;
  is_active: boolean;
}

const mockEmployees: Employee[] = [
  {
    national_id: "1000000001",
    name: "Ahmed Mohamed Ali",
    employee_id: "EMP-001",
    department: "Information Technology",
    is_active: true,
  },
  {
    national_id: "1000000002",
    name: "Fatima Hassan Abdullah",
    employee_id: "EMP-002",
    department: "Human Resources",
    is_active: true,
  },
  {
    national_id: "1000000003",
    name: "Omar Khaled Mahmoud",
    employee_id: "EMP-003",
    department: "Finance",
    is_active: false,
  },
];

export async function checkEmployeeEligibility(
  nationalId: string
): Promise<boolean> {
  await new Promise((resolve) => setTimeout(resolve, 300));

  const employee = mockEmployees.find(
    (e) => e.national_id === nationalId && e.is_active
  );

  return !!employee;
}

export async function getEmployeeByNationalId(
  nationalId: string
): Promise<Employee | null> {
  await new Promise((resolve) => setTimeout(resolve, 100));

  return (
    mockEmployees.find((e) => e.national_id === nationalId) ?? null
  );
}
