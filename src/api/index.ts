import axios from 'axios';

const axiosBaseURL = axios.create({
  baseURL: "http://192.168.191.93:8000/",
  headers: {
    "Access-Control-Allow-Origin": "*",
  },
});

import { useMutation, useQuery } from "@tanstack/react-query";
import { AuthContextValue, useAuth } from "../providers/AuthProvider";
import { Rule } from "../types/rule";
import { NationalId } from '@/types/nationalId';
import { Identity } from '@/types/identity';
import { Prediction } from '@/types/predict';


// export const useSignIn = async () => {
//     return useMutation({
//         mutationFn: async ({ email, password }: { email: string, password: string }) => {
//             const status = await supabase.from('profiles').select('status').eq('email', email).single();

//             if (status.data?.status === 'INACTIVE') {
//                 return null;
//             }

//             const result = await supabase.auth.signUp({ email, password });

//             if (result.error) {
//                 throw new Error(result.error.message);
//             }

//             return result;
//         }
//     })
// }

// export const useSignUp = async () => {
//     return useMutation({
//         mutationFn: async ({ email, password }: { email: string, password: string, }) => {
//             const result = await supabase.auth.signUp({ email, password, });

//             if (result.error) {
//                 throw new Error(result.error.message);
//             }

//             return result;
//         }
//     })
// }

export const useCreateUser = () => {
  const { user } = useAuth() as AuthContextValue;

  return useMutation({
    mutationFn: async (data: {
      orgId: string;
      role: string;
      fullName: string;
      username: string;
      phoneNo: string;
      email: string;
      bankAccount: string;
    }) => {
      const result = await axiosBaseURL.post(
        `/users/create`,
        { id: null, organization: null, ...data },
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return result;
    },
  });
};

// export const useSignOut = () => {
//     return useMutation({
//         mutationFn: async () => {
//             const result = await supabase.auth.signOut();

//             if (result.error) {
//                 throw new Error(result.error.message);
//             }

//             return result;
//         }
//     })
// }


export const useChangePassword = () => {
  const { user } = useAuth() as AuthContextValue;

  return useMutation({
    mutationFn: async (password: string) => {
      const result = await axiosBaseURL.post(
        `/fe/changePassword`,
        {
          userName: user?.userName,
          newPassword: password,
        },
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );

      return result;
    },
  });
};

export const useGetRules = () => {
  return useQuery<Rule[], Error>({
    queryKey: ["rules"],
    queryFn: async () => {
      const res = await axiosBaseURL.get(`/rules/`);
      return res.data as Rule[];
    },
  });
};

export const useGetRule = (id?: number) => {
  return useQuery<Rule, Error>({
    queryKey: ["rule", id],
    enabled: !!id,
    queryFn: async () => {
      const res = await axiosBaseURL.get(`/rules/${id}/`);
      return res.data as Rule;
    },
  });
};

export const useCreateRule = () => {
  const { user } = useAuth() as AuthContextValue;

  return useMutation({
    mutationFn: async (data: Rule) => {
      const res = await axiosBaseURL.post(
        `/rules/`,
        data,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    },
  });
};

export const useUpdateRule = () => {
  const { user } = useAuth() as AuthContextValue;

  return useMutation({
    mutationFn: async ({ id, data }: { id: number; data: { name?: string; description?: string; condition_type?: string; is_active?: boolean; } }) => {
      const res = await axiosBaseURL.put(
        `/rules/${id}/`,
        data,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    },
  });
};

export const useDeleteRule = () => {
  const { user } = useAuth() as AuthContextValue;

  return useMutation({
    mutationFn: async (id: number) => {
      const res = await axiosBaseURL.delete(`/rules/${id}/`, {
        headers: {
          header: `${user?.userId}/${user?.token}`,
        },
      });
      return res.data;
    },
  });
};

export const useToggleRule = () => {
  const { user } = useAuth() as AuthContextValue;

  return useMutation({
    mutationFn: async (id: number) => {
      const res = await axiosBaseURL.patch(`/rules/${id}/toggle`, null, {
        headers: {
          header: `${user?.userId}/${user?.token}`,
        },
      });
      return res.data;
    },
  });
};

// National Id Verification API
export const useVerifyNationalId = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async (data:NationalId) => {
      const res = await axiosBaseURL.post(

        `/verify/nid`,
        data,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// Verify nid/tin/verify/{tin_number}
export const useVerifyTin = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async (tin_number: string) => {
      const res = await axiosBaseURL.get(
        `/nid/tin/verify/${tin_number}`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
};


// Get All Identity from national api
export const useGetAllIdentity = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({  
    mutationFn: async () => {
      const res = await axiosBaseURL.get(
        `/identity`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// Get All Identity List (Query version)
export const useGetAllIdentityList = () => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["identityList"],
    queryFn: async () => {
      const res = await axiosBaseURL.get(
        `/identity`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// Get Identity by national_id
export const useGetIdentityByNationalId = (national_id?: string) => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["identity", national_id],
    enabled: !!national_id,
    queryFn: async ({ queryKey, signal }) => {
      const nid = queryKey[1] as string;
      const res = await axiosBaseURL.get(
        `/identity/${nid}`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
          signal,
        }
      );
      return res.data;
    }
  });
}

// Create Identity 
export const useCreateIdentity = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({  
    mutationFn: async (data: Identity) => {
      const res = await axiosBaseURL.post(
        `/identity/`,
        data,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    } 
  });
}


// Create Loan Application
export const useCreateLoanApplication = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async (data: {
      user_id: number;
      application_amount: number;
      loan_purpose: string;
      employment_status: string;
      monthly_income: number;
      ip_address?: string;
    }) => {
      const res = await axiosBaseURL.post(
        `/loans/applications/`,
        data,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// /loans/all
export const useGetLoanApplications = () => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["loanApplications"],
    queryFn: async () => {
      const res = await axiosBaseURL.get(
        `/loans/all`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// /loans/applications/user/{user_id}
export const useGetLoanApplicationsByUserId = (user_id?: string) => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["loanApplications", user_id],
    enabled: !!user_id,
    queryFn: async ({ queryKey, signal }) => {
      const uid = queryKey[1] as string;
      const res = await axiosBaseURL.get(
        `/loans/applications/user/${uid}`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
          signal,
        }
      );
      return res.data;
    }
  });
}

// /loans/applications/{application_id}
export const useGetLoanApplicationById = (application_id?: string) => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["loanApplication", application_id],
    enabled: !!application_id,
    queryFn: async ({ queryKey, signal }) => {
      const appId = queryKey[1] as string;
      const res = await axiosBaseURL.get(
        `/loans/applications/${appId}`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
          signal,
        }
      );
      return res.data;
    }
  });
}


// loans/applications/{application_id}/approve
export const useApproveLoanApplication = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async (application_id: string) => {
      const res = await axiosBaseURL.post(
        `/loans/applications/${application_id}/approve`,
        null,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}
// loans/applications/{application_id}/reject
export const useRejectLoanApplication = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async (application_id: string) => {
      const res = await axiosBaseURL.post(
        `/loans/applications/${application_id}/reject`,
        null,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// Get User Loans
export const useGetUserLoans = (user_id?: number) => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["userLoans", user_id],
    enabled: !!user_id,
    queryFn: async ({ queryKey, signal }) => {
      const uid = queryKey[1] as number;
      const res = await axiosBaseURL.get(
        `/loans/user/${uid}`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
          signal,
        }
      );
      return res.data;
    }
  });
}

// Get Active Loans by user
export const useGetActiveLoans = (user_id?: number) => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["activeLoans", user_id],
    enabled: !!user_id,
    queryFn: async ({ queryKey, signal }) => {
      const uid = queryKey[1] as number;
      const res = await axiosBaseURL.get(
        `/loans/user/${uid}/active`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
          signal,
        }
      );
      return res.data;
    }
  });
}

// Close Loan
export const useCloseLoan = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async (loan_id: number) => {
      const res = await axiosBaseURL.post(  
        `/loans/${loan_id}/close`,
        null,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// Get Applications Today by user_id
export const useGetApplicationsToday = (user_id?: number) => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["applicationsToday", user_id],
    enabled: !!user_id,
    queryFn: async ({ queryKey, signal }) => {
      const uid = queryKey[1] as number;
      const res = await axiosBaseURL.get(
        `/loans/user/${uid}/applications/today`,
        { 
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
          signal,
        }
      );
      return res.data;
    }
  });
}

//Get Recent Applications by user_id
export const useGetRecentApplications = (user_id?: number) => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["recentApplications", user_id],
    enabled: !!user_id,
    queryFn: async ({ queryKey, signal }) => {
      const uid = queryKey[1] as number;
      const res = await axiosBaseURL.get(
        `/loans/user/${uid}/applications/recent`,
        { 
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
          signal,
        }
      );
      return res.data;
    }
  });
}

// Check Transaction 
export const useCheckTransaction = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async (data:any) => {
      const res = await axiosBaseURL.post(
        `/transaction`,
        data,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}


// Get Transaction by user_id
export const useGetTransactionsByUserId = (user_id?: number) => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["transactions", user_id],
    enabled: !!user_id,
    queryFn: async () => {
      const res = await axiosBaseURL.get(
        `/transaction/history/${user_id}`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}


// User Management APIs
export const useGetUsers = () => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const res = await axiosBaseURL.get(
        `/users`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
};

// /users/{user_id}
export const useGetUserById = (user_id?: number) => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["user", user_id],
    enabled: !!user_id,
    queryFn: async () => {
      const res = await axiosBaseURL.get(
        `/users/${user_id}`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}


// /users/register
export const useRegisterUser = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async (data: {
      username: string;
      email: string;
      password: string;
      first_name: string;
      last_name: string;
      gender: string;
      phone_number: string;
    }) => {
      const res = await axiosBaseURL.post(
        `/users/register`,
        data,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    },
  });
} 

//  /users/login
export const useLoginUser = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async (data: {
      username: string;
      password: string;
    }) => {
      const res = await axiosBaseURL.post(
        `/users/login`,
        data,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
} 

// /users/{user_id}/roles
export const useGetUserRoles = (user_id?: number) => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["userRoles", user_id],
    enabled: !!user_id,
    queryFn: async () => {
      const res = await axiosBaseURL.get(
        `/users/${user_id}/roles`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// users/me
export const useGetMe = () => {
  const { user } = useAuth() as AuthContextValue;
  return useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await axiosBaseURL.get(
        `/users/me`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// Assign role to user
export const useAssignUserRole = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async ({ user_id, role }: { user_id: number; role: string }) => {
      const res = await axiosBaseURL.post(
        `/users/${user_id}/roles`,
        { role },
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// Update user
export const useUpdateUser = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async ({ user_id, data }: { user_id: number; data: any }) => {
      const res = await axiosBaseURL.put(
        `/users/${user_id}`,
        data,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// Delete user
export const useDeleteUser = () => {
  const { user } = useAuth() as AuthContextValue;
  return useMutation({
    mutationFn: async (user_id: number) => {
      const res = await axiosBaseURL.delete(
        `/users/${user_id}`,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    }
  });
}

// Alerts
interface GetAlertsParams {
  status?: string | null;
  assigned_to?: number | null;
}

export const useGetAlerts = (params: GetAlertsParams = {}) => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["alerts", params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      
      if (params.status) {
        queryParams.append("status", params.status);
      }
      
      if (params.assigned_to) {
        queryParams.append("assigned_to", params.assigned_to.toString());
      }
      
      const url = `/alerts${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      
      const res = await axiosBaseURL.get(url, {
        headers: {
          header: `${user?.userId}/${user?.token}`,
        },
      });
      
      return res.data;
    },
    enabled: !!user?.userId && !!user?.token,
  });
};


//Assign Alert
export const useAssignAlert = () => {
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (data: {
      alertId: number;
      analystId: number;
    }) => {
      const res = await axiosBaseURL.post(
        `/alerts/${data.alertId}/assign/${data.analystId}`,
        {},
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    },
  });
};

// Get cases
interface GetCasesParams {
  status?: string | null;
  assigned_to?: number | null;
}

export const useGetCases = (params: GetCasesParams = {}) => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["cases", params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      
      if (params.status) {
        queryParams.append("status", params.status);
      }
      
      if (params.assigned_to) {
        queryParams.append("assigned_to", params.assigned_to.toString());
      }
      
      const url = `/cases${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
      
      const res = await axiosBaseURL.get(url, {
        headers: {
          header: `${user?.userId}/${user?.token}`,
        },
      });
      
      return res.data;
    },
    enabled: !!user?.userId && !!user?.token,
  });
};

// Assign case
export const useAssignCase = () => {
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (data: {
      caseId: number;
      analystId: number;
    }) => {
      const res = await axiosBaseURL.post(
        `/cases/${data.caseId}/assign/${data.analystId}`,
        {},
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    },
  });
};

// Create case
export const useCreateCase = () => {
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (data: {
      alert_id?: number;
      title: string;
      description: string;
      priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    }) => {
      const res = await axiosBaseURL.post(
        `/cases`,
        data,
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    },
  });
};

// Add case followup
export const useAddCaseFollowup = () => {
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (data: {
      caseId: number;
      notes: string;
      status?: string;
    }) => {
      const res = await axiosBaseURL.post(
        `/cases/${data.caseId}/followups`,
        {
          notes: data.notes,
          status: data.status
        },
        {
          headers: {
            header: `${user?.userId}/${user?.token}`,
          },
        }
      );
      return res.data;
    },
  });
};

// ML Health Check
export const useMLHealthCheck = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["ml-health"],
    queryFn: async () => {
      const res = await axiosBaseURL.get(`/ml/health`, {
        headers: {
          header: `${user?.userId}/${user?.token}`,
        },
      });
      return res.data;
    },
    refetchInterval: 30000, // Refresh every 30 seconds
    retry: 2,
  });
};

// Fraud Prediction
export const useFraudPrediction = () => {
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (data: Prediction) => {
      const res = await axiosBaseURL.post(`/ml/predict`, data, {
        headers: {
          header: `${user?.userId}/${user?.token}`,
        },
      });
      return res.data;
    },
  });
};





