"use client";

import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  Ban,
  Check,
  ChevronRight,
  Clock3,
  Eye,
  KeyRound,
  Loader2,
  MailCheck,
  Search,
  ShieldCheck,
  UserPlus,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { apiClient } from "@/lib/auth/api-client";

type Role =
  | "BUYER"
  | "VENDOR"
  | "SUPERADMIN"
  | "MARKETADMIN";

type CreateUserRole =
  | "BUYER"
  | "VENDOR"
  | "MARKETADMIN";

type UserRecord = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  state: string | null;
  lga: string | null;
  email: string;
  role: Role;
  emailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  vendorProfile?: {
    id: string;
    verified: boolean;
    featured: boolean;
    profileImage: string | null;
  } | null;

  shop?: {
    id: string;
    businessName: string | null;
    marketId: string | null;
    laneId: string | null;
  } | null;
};

type Summary = {
  total: number;
  buyers: number;
  vendors: number;
  marketAdmins: number;
  superAdmins: number;
  active: number;
  inactive: number;
  verified: number;
  unverified: number;
};

type ActionType =
  | "role"
  | "activate"
  | "deactivate"
  | "verify"
  | "reset"
  | null;

type CreateUserPayload = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password: string;
  role: CreateUserRole;
};

const ROLE_LABELS: Record<Role, string> = {
  BUYER: "Buyer",
  VENDOR: "Vendor",
  SUPERADMIN: "Super Admin",
  MARKETADMIN: "Market Admin",
};

const ROLE_STYLES: Record<Role, string> = {
  BUYER:
    "bg-slate-100 text-slate-700 ring-1 ring-slate-200",
  VENDOR:
    "bg-blue-50 text-blue-700 ring-1 ring-blue-200",
  SUPERADMIN:
    "bg-purple-50 text-purple-700 ring-1 ring-purple-200",
  MARKETADMIN:
    "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
};

export default function UserManagementClient() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [summary, setSummary] =
    useState<Summary | null>(null);

  const [search, setSearch] = useState("");

  const [roleFilter, setRoleFilter] =
    useState<Role | "ALL">("ALL");

  const [statusFilter, setStatusFilter] =
    useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");

  const [verificationFilter, setVerificationFilter] =
    useState<"ALL" | "VERIFIED" | "UNVERIFIED">("ALL");

  const [selectedUser, setSelectedUser] =
    useState<UserRecord | null>(null);

  const [action, setAction] =
    useState<ActionType>(null);

  const [actionUser, setActionUser] =
    useState<UserRecord | null>(null);

  const [newRole, setNewRole] =
    useState<Role>("BUYER");

  const [showCreateUser, setShowCreateUser] =
    useState(false);

  const [loading, setLoading] = useState(true);

  const [actionLoading, setActionLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const [usersResponse, summaryResponse] =
          await Promise.all([
            apiClient.get("/admin/users"),
            apiClient.get("/admin/users/summary"),
          ]);

        const usersPayload = usersResponse.data;

        const rawUsers = Array.isArray(usersPayload)
          ? usersPayload
          : Array.isArray(usersPayload?.users)
            ? usersPayload.users
            : Array.isArray(usersPayload?.data)
              ? usersPayload.data
              : [];

        if (!cancelled) {
          setUsers(rawUsers);
          setSummary(summaryResponse.data);
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(
            err?.response?.data?.message ||
              "Unable to load users.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      if (
        roleFilter !== "ALL" &&
        user.role !== roleFilter
      ) {
        return false;
      }

      if (
        statusFilter === "ACTIVE" &&
        !user.isActive
      ) {
        return false;
      }

      if (
        statusFilter === "INACTIVE" &&
        user.isActive
      ) {
        return false;
      }

      if (
        verificationFilter === "VERIFIED" &&
        !user.emailVerified
      ) {
        return false;
      }

      if (
        verificationFilter === "UNVERIFIED" &&
        user.emailVerified
      ) {
        return false;
      }

      if (!query) {
        return true;
      }

      return [
        user.firstName,
        user.lastName,
        user.email,
        user.role,
        user.shop?.businessName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [
    users,
    search,
    roleFilter,
    statusFilter,
    verificationFilter,
  ]);

  const openAction = (
    type: Exclude<ActionType, null>,
    user: UserRecord,
  ) => {
    setAction(type);
    setActionUser(user);

    if (type === "role") {
      setNewRole(user.role);
    }
  };

  const closeAction = () => {
    if (actionLoading) {
      return;
    }

    setAction(null);
    setActionUser(null);
  };

  const createUser = async (
    payload: CreateUserPayload,
  ) => {
    try {
      setActionLoading(true);

      await apiClient.post(
        "/admin/users",
        payload,
      );

      toast.success(
        "User account created successfully.",
      );

      setShowCreateUser(false);

      setRefreshKey(
        (current) => current + 1,
      );
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          "Unable to create the user account.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const performAction = async () => {
    if (!action || !actionUser) {
      return;
    }

    setActionLoading(true);

    try {
      if (action === "role") {
        await apiClient.patch(
          `/admin/users/${actionUser.id}/role`,
          {
            role: newRole,
          },
        );

        toast.success(
          "User role updated successfully.",
        );
      }

      if (action === "activate") {
        await apiClient.patch(
          `/admin/users/${actionUser.id}/status`,
          {
            isActive: true,
          },
        );

        toast.success(
          "User account activated successfully.",
        );
      }

      if (action === "deactivate") {
        await apiClient.patch(
          `/admin/users/${actionUser.id}/status`,
          {
            isActive: false,
          },
        );

        toast.success(
          "User account deactivated successfully.",
        );
      }

      if (action === "verify") {
        await apiClient.patch(
          `/admin/users/${actionUser.id}/verify-email`,
        );

        toast.success(
          "User email verified successfully.",
        );
      }

      if (action === "reset") {
        await apiClient.post(
          `/admin/users/${actionUser.id}/reset-password`,
        );

        toast.success(
          "Temporary password generated and sent to the user email.",
        );
      }

      closeAction();
      setSelectedUser(null);

      setRefreshKey(
        (current) => current + 1,
      );
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message ||
          "Unable to complete the requested action.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#f5f7fa]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Users className="h-4 w-4" />
                Super Admin
                <ChevronRight className="h-4 w-4" />
                Users
              </div>

              <h1 className="mt-2 text-2xl font-bold text-[#172033]">
                User Management
              </h1>

              <p className="mt-1 max-w-3xl text-sm text-slate-500">
                Manage platform users, roles, account
                status, email verification, and
                administrative access.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                setShowCreateUser(true)
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#172033] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
            >
              <UserPlus className="h-4 w-4" />
              Create User
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] p-4 sm:p-6 lg:p-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            label="Total Users"
            count={
              summary?.total ?? users.length
            }
            icon={
              <Users className="h-5 w-5" />
            }
          />

          <SummaryCard
            label="Active"
            count={summary?.active ?? 0}
            icon={
              <Check className="h-5 w-5" />
            }
          />

          <SummaryCard
            label="Inactive"
            count={summary?.inactive ?? 0}
            icon={
              <Ban className="h-5 w-5" />
            }
          />

          <SummaryCard
            label="Unverified"
            count={
              summary?.unverified ?? 0
            }
            icon={
              <Clock3 className="h-5 w-5" />
            }
          />
        </div>

        <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-4">
            <div className="grid gap-3 lg:grid-cols-[1fr_auto_auto_auto]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value,
                    )
                  }
                  placeholder="Search name, email, role, shop..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#d2834b]"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(event) =>
                  setRoleFilter(
                    event.target.value as
                      | Role
                      | "ALL",
                  )
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
              >
                <option value="ALL">
                  All Roles
                </option>

                <option value="BUYER">
                  Buyer
                </option>

                <option value="VENDOR">
                  Vendor
                </option>

                <option value="MARKETADMIN">
                  Market Admin
                </option>

                <option value="SUPERADMIN">
                  Super Admin
                </option>
              </select>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as
                      | "ALL"
                      | "ACTIVE"
                      | "INACTIVE",
                  )
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
              >
                <option value="ALL">
                  All Status
                </option>

                <option value="ACTIVE">
                  Active
                </option>

                <option value="INACTIVE">
                  Inactive
                </option>
              </select>

              <select
                value={verificationFilter}
                onChange={(event) =>
                  setVerificationFilter(
                    event.target.value as
                      | "ALL"
                      | "VERIFIED"
                      | "UNVERIFIED",
                  )
                }
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
              >
                <option value="ALL">
                  All Verification
                </option>

                <option value="VERIFIED">
                  Verified
                </option>

                <option value="UNVERIFIED">
                  Unverified
                </option>
              </select>
            </div>
          </div>

          {loading ? (
            <LoadingTable />
          ) : error ? (
            <div className="p-12 text-center">
              <X className="mx-auto h-9 w-9 text-red-300" />

              <p className="mt-3 text-sm font-semibold text-red-600">
                {error}
              </p>

              <button
                type="button"
                onClick={() =>
                  setRefreshKey(
                    (current) =>
                      current + 1,
                  )
                }
                className="mt-4 rounded-xl bg-[#172033] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Retry
              </button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-14 text-center">
              <Users className="mx-auto h-9 w-9 text-slate-300" />

              <p className="mt-3 text-sm font-semibold text-slate-600">
                No users found
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Try a different search or filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px]">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      User
                    </th>

                    <th className="px-5 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Role
                    </th>

                    <th className="px-5 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Account
                    </th>

                    <th className="px-5 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Verification
                    </th>

                    <th className="px-5 py-3 text-left text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Shop
                    </th>

                    <th className="px-5 py-3 text-right text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <UserRow
                      key={user.id}
                      user={user}
                      onView={() =>
                        setSelectedUser(user)
                      }
                      onAction={openAction}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          onClose={() =>
            setSelectedUser(null)
          }
          onAction={openAction}
        />
      )}

      {action && actionUser && (
        <ActionModal
          action={action}
          user={actionUser}
          newRole={newRole}
          setNewRole={setNewRole}
          loading={actionLoading}
          onClose={closeAction}
          onConfirm={performAction}
        />
      )}

      {showCreateUser && (
        <CreateUserModal
          loading={actionLoading}
          onClose={() =>
            setShowCreateUser(false)
          }
          onSubmit={createUser}
        />
      )}
    </div>
  );
}

function SummaryCard({
  label,
  count,
  icon,
}: {
  label: string;
  count: number;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-500">
          {icon}
        </div>

        <span className="text-2xl font-bold text-slate-900">
          {count}
        </span>
      </div>

      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
    </div>
  );
}

function UserRow({
  user,
  onView,
  onAction,
}: {
  user: UserRecord;
  onView: () => void;
  onAction: (
    type: Exclude<ActionType, null>,
    user: UserRecord,
  ) => void;
}) {
  const displayName =
    [user.firstName, user.lastName]
      .filter(Boolean)
      .join(" ") || "Unnamed User";

  return (
    <tr className="hover:bg-slate-50/60">
      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          {user.vendorProfile?.profileImage ? (
            <img
              src={user.vendorProfile.profileImage}
              alt={displayName}
              className="h-11 w-11 rounded-xl object-cover ring-1 ring-slate-200"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
              <UserRound className="h-5 w-5" />
            </div>
          )}

          <div className="min-w-0">
            <p className="font-semibold text-slate-900">
              {displayName}
            </p>

            <p className="mt-0.5 truncate text-xs text-slate-500">
              {user.email}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${ROLE_STYLES[user.role]}`}
        >
          {ROLE_LABELS[user.role]}
        </span>
      </td>

      <td className="px-5 py-4">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
            user.isActive
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
              : "bg-red-50 text-red-700 ring-1 ring-red-200"
          }`}
        >
          {user.isActive
            ? "Active"
            : "Inactive"}
        </span>
      </td>

      <td className="px-5 py-4">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
            user.emailVerified
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {user.emailVerified ? (
            <>
              <ShieldCheck className="h-3 w-3" />
              Verified
            </>
          ) : (
            <>
              <Clock3 className="h-3 w-3" />
              Unverified
            </>
          )}
        </span>
      </td>

      <td className="px-5 py-4">
        <p className="text-sm font-medium text-slate-700">
          {user.shop?.businessName ||
            "No shop configured"}
        </p>
      </td>

      <td className="px-5 py-4">
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onView}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          >
            <Eye className="h-3.5 w-3.5" />
            View
          </button>

          <button
            type="button"
            onClick={() =>
              onAction("role", user)
            }
            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
          >
            Role
          </button>
        </div>
      </td>
    </tr>
  );
}

function UserDetailsModal({
  user,
  onClose,
  onAction,
}: {
  user: UserRecord;
  onClose: () => void;
  onAction: (
    type: Exclude<ActionType, null>,
    user: UserRecord,
  ) => void;
}) {
  const displayName =
    [user.firstName, user.lastName]
      .filter(Boolean)
      .join(" ") || "Unnamed User";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              User Account
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              {displayName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          <DetailItem
            label="Email"
            value={user.email}
          />

          <DetailItem
            label="Role"
            value={ROLE_LABELS[user.role]}
          />

          <DetailItem
            label="Account Status"
            value={
              user.isActive
                ? "Active"
                : "Inactive"
            }
          />

          <DetailItem
            label="Email Verification"
            value={
              user.emailVerified
                ? "Verified"
                : "Unverified"
            }
          />

          <DetailItem
            label="State"
            value={
              user.state || "Not provided"
            }
          />

          <DetailItem
            label="LGA"
            value={
              user.lga || "Not provided"
            }
          />

          <DetailItem
            label="Created"
            value={formatDate(user.createdAt)}
          />

          <DetailItem
            label="Updated"
            value={formatDate(user.updatedAt)}
          />

          <DetailItem
            label="Shop"
            value={
              user.shop?.businessName ||
              "No shop configured"
            }
          />

          {user.vendorProfile && (
            <>
              <DetailItem
                label="Vendor Verified"
                value={
                  user.vendorProfile.verified
                    ? "Yes"
                    : "No"
                }
              />

              <DetailItem
                label="Featured Vendor"
                value={
                  user.vendorProfile.featured
                    ? "Yes"
                    : "No"
                }
              />
            </>
          )}
        </div>

        <div className="border-t border-slate-200 p-6">
          <h3 className="text-sm font-bold text-slate-900">
            Administrative Actions
          </h3>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <ActionButton
              icon={
                <Users className="h-4 w-4" />
              }
              label="Change Role"
              onClick={() =>
                onAction("role", user)
              }
            />

            {user.isActive ? (
              <ActionButton
                icon={
                  <Ban className="h-4 w-4" />
                }
                label="Deactivate"
                onClick={() =>
                  onAction(
                    "deactivate",
                    user,
                  )
                }
              />
            ) : (
              <ActionButton
                icon={
                  <Check className="h-4 w-4" />
                }
                label="Activate"
                onClick={() =>
                  onAction(
                    "activate",
                    user,
                  )
                }
              />
            )}

            {!user.emailVerified && (
              <ActionButton
                icon={
                  <MailCheck className="h-4 w-4" />
                }
                label="Verify Email"
                onClick={() =>
                  onAction(
                    "verify",
                    user,
                  )
                }
              />
            )}

            <ActionButton
              icon={
                <KeyRound className="h-4 w-4" />
              }
              label="Reset Password"
              onClick={() =>
                onAction("reset", user)
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ActionModal({
  action,
  user,
  newRole,
  setNewRole,
  loading,
  onClose,
  onConfirm,
}: {
  action: Exclude<ActionType, null>;
  user: UserRecord;
  newRole: Role;
  setNewRole: (role: Role) => void;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const displayName =
    [user.firstName, user.lastName]
      .filter(Boolean)
      .join(" ") || user.email;

  const titles: Record<
    Exclude<ActionType, null>,
    string
  > = {
    role: "Change User Role",
    activate: "Activate User",
    deactivate: "Deactivate User",
    verify: "Verify Email",
    reset: "Reset Password",
  };

  const descriptions: Record<
    Exclude<ActionType, null>,
    string
  > = {
    role: "Select the new role for this user.",
    activate:
      "This will restore the user's ability to sign in and use the platform.",
    deactivate:
      "This will deactivate the account and prevent the user from using authenticated services.",
    verify:
      "This will manually mark the user's email address as verified.",
    reset:
      "A temporary password will be generated and sent to the user's email address.",
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <div className="border-b border-slate-200 px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Administrative Action
              </p>

              <h2 className="mt-1 text-lg font-bold text-slate-900">
                {titles[action]}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <p className="text-sm text-slate-600">
            <strong>{displayName}</strong>
          </p>

          <p className="mt-2 text-sm text-slate-500">
            {descriptions[action]}
          </p>

          {action === "role" && (
            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                New Role
              </label>

              <select
                value={newRole}
                onChange={(event) =>
                  setNewRole(
                    event.target.value as Role,
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
              >
                <option value="BUYER">
                  Buyer
                </option>

                <option value="VENDOR">
                  Vendor
                </option>

                <option value="MARKETADMIN">
                  Market Admin
                </option>
              </select>

              {user.role === "SUPERADMIN" && (
                <p className="mt-2 text-xs font-medium text-purple-600">
                  SUPERADMIN accounts cannot be
                  downgraded through User Management.
                </p>
              )}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={
                loading ||
                (action === "role" &&
                  user.role === "SUPERADMIN")
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#172033] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {loading && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}

              Confirm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CreateUserModal({
  loading,
  onClose,
  onSubmit,
}: {
  loading: boolean;
  onClose: () => void;
  onSubmit: (
    payload: CreateUserPayload,
  ) => Promise<void>;
}) {
  const [firstName, setFirstName] =
    useState("");

  const [lastName, setLastName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [phone, setPhone] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [role, setRole] =
    useState<CreateUserRole>("BUYER");

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (
      !firstName.trim() ||
      !lastName.trim() ||
      !email.trim() ||
      !password.trim()
    ) {
      toast.error(
        "Please complete all required fields.",
      );
      return;
    }

    if (password.length < 8) {
      toast.error(
        "Password must be at least 8 characters.",
      );
      return;
    }

    await onSubmit({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      password,
      role,
    });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Super Admin
            </p>

            <h2 className="mt-1 text-xl font-bold text-slate-900">
              Create User
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Create a customer, vendor, or market
              admin account.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-5 p-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                First Name *
              </label>

              <input
                value={firstName}
                onChange={(event) =>
                  setFirstName(
                    event.target.value,
                  )
                }
                required
                minLength={2}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
                placeholder="John"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Last Name *
              </label>

              <input
                value={lastName}
                onChange={(event) =>
                  setLastName(
                    event.target.value,
                  )
                }
                required
                minLength={2}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
                placeholder="Doe"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email *
              </label>

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
                placeholder="john@example.com"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Phone
              </label>

              <input
                type="tel"
                value={phone}
                onChange={(event) =>
                  setPhone(event.target.value)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
                placeholder="+2348012345678"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Account Type *
              </label>

              <select
                value={role}
                onChange={(event) =>
                  setRole(
                    event.target.value as CreateUserRole,
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
              >
                <option value="BUYER">
                  Customer
                </option>

                <option value="VENDOR">
                  Vendor
                </option>

                <option value="MARKETADMIN">
                  Market Admin
                </option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Initial Password *
              </label>

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(
                    event.target.value,
                  )
                }
                required
                minLength={8}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#d2834b]"
                placeholder="Minimum 8 characters"
              />
            </div>
          </div>

          <div className="border-t border-slate-200 bg-slate-50 px-6 py-4">
            <p className="text-xs text-slate-500">
              The account will be created as active
              and email-verified. Vendor accounts
              will also receive a Vendor Profile.
            </p>
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#172033] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {loading && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}

              Create User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  );
}

function ActionButton({
  icon,
  label,
  onClick,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-50"
    >
      {icon}
      {label}
    </button>
  );
}

function LoadingTable() {
  return (
    <div className="p-10">
      <div className="flex items-center justify-center gap-3 text-sm font-medium text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" />
        Loading users...
      </div>
    </div>
  );
}

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat(
    "en-GB",
    {
      dateStyle: "medium",
      timeStyle: "short",
    },
  ).format(date);
}