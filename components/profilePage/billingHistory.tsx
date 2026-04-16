import {
  Card,
  CardBody,
  CardHeader,
  Skeleton,
  Select,
  SelectItem,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Pagination,
  Chip,
  Tabs,
  Tab,
} from "@heroui/react";
import {
  Calendar,
  CreditCard,
  Plus,
  Minus,
  Gift,
  RefreshCw,
  Image,
  Video,
  Zap,
  Activity,
} from "lucide-react";
import React, { useEffect, useState, useMemo } from "react";

import { Transaction, UsageHistory } from "@/store/slices/authSlice";
import { useAuth } from "@/hooks/useAuth";

interface BillingHistoryProps {
  defaultTab?: "billing" | "usage";
}

export default function BillingHistory({
  defaultTab = "billing",
}: BillingHistoryProps) {
  const { getTransactionHistory, getUsageHistory, transactions, usageHistory } =
    useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(defaultTab);

  // Filter and pagination states
  const [searchQuery, setSearchQuery] = useState("");
  const [operationFilter, setOperationFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        if (activeTab === "billing") {
          await getTransactionHistory();
        } else {
          await getUsageHistory();
        }
      } catch {
        setError(`Failed to load ${activeTab} history`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [activeTab, getTransactionHistory, getUsageHistory]);

  const getTransactionIcon = (operation: string) => {
    switch (operation) {
      case "CREDIT_BONUS":
        return <Gift className="h-6 w-6 text-primary" />;
      case "PLAN_RENEWAL":
        return <RefreshCw className="h-6 w-6 text-blue-500" />;
      case "CREDIT_PURCHASE":
        return (
          <Plus className="h-6 w-6 text-primary bg-primary-900/10 rounded-full" />
        );
      case "CREDIT_USAGE":
        return <Minus className="h-6 w-6 text-red-500" />;
      default:
        return <CreditCard className="h-6 w-6 text-primary" />;
    }
  };

  const getUsageIcon = (operation: string) => {
    switch (operation) {
      case "IMAGE_GENERATION":
        return <Image className="h-6 w-6 text-purple-500" />;
      case "VIDEO_GENERATION":
        return <Video className="h-6 w-6 text-blue-500" />;
      case "AI_PROCESSING":
        return <Zap className="h-6 w-6 text-yellow-500" />;
      default:
        return <Activity className="h-6 w-6 text-primary-500" />;
    }
  };

  const getStatusChip = (operation: string, isUsage: boolean = false) => {
    if (isUsage) {
      const usageConfig = {
        IMAGE_GENERATION: {
          color: "" as const,
          label: "IMAGE GENERATION",
          className: "bg-purple-500/5 text-purple-500",
        },
        VIDEO_GENERATION: {
          color: "" as const,
          label: "VIDEO GENERATION",
          className: "bg-blue-500/5 text-blue-500",
        },
        AI_PROCESSING: {
          color: "" as const,
          label: "AI PROCESSING",
          className: "bg-yellow-500/5 text-yellow-500",
        },
      };

      const config = usageConfig[operation as keyof typeof usageConfig] || {
        color: "default" as const,
        label: operation.replace(/_/g, " "),
        className: "bg-gray-500/5 text-gray-500",
      };

      return (
        <Chip
          classNames={{ base: `text-xs ${config.className}` }}
          color={config.color || undefined}
          size="sm"
          variant="flat"
        >
          {config.label}
        </Chip>
      );
    }

    const statusConfig = {
      CREDIT_BONUS: {
        color: "primary" as const,
        label: "CREDIT BONUS",
        className: "",
      },
      CREDIT_PURCHASE: {
        color: "" as const,
        label: "CREDIT PURCHASE",
        className: "bg-primary-500/5 text-primary-500",
      },
      PLAN_RENEWAL: {
        color: "" as const,
        label: "PLAN RENEWAL",
        className: "text-blue-500 bg-sky-500/5",
      },
      PLAN_UPGRADE: {
        color: "primary" as const,
        label: "PLAN UPGRADE",
        className: "",
      },
      CREDIT_USAGE: {
        color: "danger" as const,
        label: "CREDIT USAGE",
        className: "",
      },
    };

    const config = statusConfig[operation as keyof typeof statusConfig] || {
      color: "default" as const,
      label: operation.replace(/_/g, " "),
      className: "",
    };

    return (
      <Chip
        classNames={{ base: `text-xs ${config.className}` }}
        color={config.color || undefined}
        size="sm"
        variant="flat"
      >
        {config.label}
      </Chip>
    );
  };

  const formatDate = (dateString: string) => {
    try {
      // Handle both ISO strings with timezone and without
      const date = new Date(dateString);

      if (isNaN(date.getTime())) {
        return "Invalid Date";
      }

      // Get user's current timezone
      const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      return date.toLocaleString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: userTimeZone,
      });
    } catch {
      return "Invalid Date";
    }
  };

  const formatCredits = (
    amount: number,
    operation: string,
    isUsage: boolean = false,
  ) => {
    if (isUsage) {
      return (
        <span className="font-semibold text-rose-500">-{amount} credits</span>
      );
    }

    const isNegative = operation === "CREDIT_USAGE";
    const sign = isNegative ? "-" : "+";
    const colorClass = isNegative ? "text-rose-500" : "text-primary";

    return (
      <span className={`font-semibold ${colorClass}`}>
        {sign}
        {amount} credits
      </span>
    );
  };

  // Get current data based on active tab
  const currentData = activeTab === "billing" ? transactions : usageHistory;

  // Filter and pagination logic
  const filteredData = useMemo(() => {
    return currentData.filter((item) => {
      const matchesSearch =
        item.operation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.id.includes(searchQuery) ||
        ("amount" in item && item.amount.toString().includes(searchQuery));
      const matchesOperation =
        operationFilter === "all" || item.operation === operationFilter;

      return matchesSearch && matchesOperation;
    });
  }, [currentData, searchQuery, operationFilter]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;

    return filteredData.slice(startIndex, endIndex);
  }, [filteredData, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);

  // Reset pagination when tab changes
  useEffect(() => {
    setCurrentPage(1);
    setSearchQuery("");
    setOperationFilter("all");
  }, [activeTab]);

  const getOperationOptions = () => {
    if (activeTab === "usage") {
      return [
        { key: "all", label: "All Operations" },
        { key: "IMAGE_GENERATION", label: "Image Generation" },
        { key: "VIDEO_GENERATION", label: "Video Generation" },
        { key: "AUDIO_GENERATION", label: "Audio Generation" },
      ];
    } else {
      return [
        { key: "all", label: "All Operations" },
        { key: "CREDIT_BONUS", label: "Credit Bonus" },
        { key: "PLAN_RENEWAL", label: "Plan Renewal" },
        { key: "CREDIT_PURCHASE", label: "Credit Purchase" },
        { key: "SUBSCRIPTION_PAYMENT", label: "Subscription" },
      ];
    }
  };

  // Dynamic columns based on active tab
  const columns = useMemo(() => {
    const baseColumns = [
      { name: "DESCRIPTION", uid: "description" },
      { name: "DATE", uid: "date" },
      { name: "TYPE", uid: "type" },
      { name: "CREDITS", uid: "credits" },
    ];

    if (activeTab === "billing") {
      baseColumns.push({ name: "AMOUNT", uid: "amount" });
    }

    baseColumns.push({
      name: activeTab === "usage" ? "USAGE ID" : "TRANSACTION ID",
      uid: "id",
    });

    return baseColumns;
  }, [activeTab]);

  // Render table cells based on column configuration
  const renderTableCells = (item: Transaction | UsageHistory) => {
    const cells = [];

    // Description cell
    cells.push(
      <TableCell key="description">
        <div className="flex items-center gap-3">
          {activeTab === "billing"
            ? getTransactionIcon(item.operation)
            : getUsageIcon(item.operation)}
          <span className="text-sm font-medium">
            {item.operation.replace(/_/g, " ")}
          </span>
        </div>
      </TableCell>,
    );

    // Date cell
    cells.push(
      <TableCell key="date">
        <span className="text-sm text-gray-300">
          {formatDate(
            activeTab === "billing"
              ? (item as Transaction).created_at
              : (item as UsageHistory).used_at,
          )}
        </span>
      </TableCell>,
    );

    // Type cell
    cells.push(
      <TableCell key="type">
        {getStatusChip(item.operation, activeTab === "usage")}
      </TableCell>,
    );

    // Credits cell
    cells.push(
      <TableCell key="credits">
        {activeTab === "billing"
          ? formatCredits((item as Transaction).credits_added, item.operation)
          : formatCredits((item as UsageHistory).credits, item.operation, true)}
      </TableCell>,
    );

    // Amount cell (only for billing)
    if (activeTab === "billing") {
      cells.push(
        <TableCell key="amount">
          <span className="text-sm font-semibold text-primary">
            ${(item as Transaction).amount.toFixed(2)}
          </span>
        </TableCell>,
      );
    }

    // ID cell
    cells.push(
      <TableCell key="id">
        <span className="text-xs text-gray-400 font-mono">{item.id}</span>
      </TableCell>,
    );

    return cells;
  };

  // Render skeleton cells based on column configuration
  const renderSkeletonCells = () => {
    const cells = [];

    // Description skeleton
    cells.push(
      <TableCell key="description">
        <div className="flex items-center gap-3">
          <Skeleton className="h-6 w-6 rounded-full" />
          <Skeleton className="h-4 w-48 rounded-md" />
        </div>
      </TableCell>,
    );

    // Date skeleton
    cells.push(
      <TableCell key="date">
        <Skeleton className="h-4 w-32 rounded-md" />
      </TableCell>,
    );

    // Type skeleton
    cells.push(
      <TableCell key="type">
        <Skeleton className="h-6 w-24 rounded-full" />
      </TableCell>,
    );

    // Credits skeleton
    cells.push(
      <TableCell key="credits">
        <Skeleton className="h-4 w-20 rounded-md" />
      </TableCell>,
    );

    // Amount skeleton (only for billing)
    if (activeTab === "billing") {
      cells.push(
        <TableCell key="amount">
          <Skeleton className="h-4 w-16 rounded-md" />
        </TableCell>,
      );
    }

    // ID skeleton
    cells.push(
      <TableCell key="id">
        <Skeleton className="h-3 w-36 rounded-md" />
      </TableCell>,
    );

    return cells;
  };

  if (error) {
    return (
      <div className="flex justify-center min-h-full w-full bg-neutral-950 rounded-b-xl">
        <Card className="bg-neutral-950 shadow-none h-full max-w-screen-xl w-full p-3">
          <CardBody className="flex items-center justify-center text-center py-12">
            <div className="text-red-500 mb-2">
              <CreditCard className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Error Loading History
            </h3>
            <p className="text-gray-400">{error}</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex justify-center min-h-full w-full bg-neutral-950 rounded-b-xl">
      <Card className="bg-neutral-950 shadow-none h-full max-w-screen-xl w-full p-3">
        <CardHeader className="flex flex-col items-start">
          <div className="flex flex-col gap-2 w-full">
            <div className="flex items-start justify-between">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                {activeTab === "billing" ? (
                  <Calendar className="h-5 w-5 text-primary" />
                ) : (
                  <Activity className="h-6 w-6 text-primary" />
                )}
                {activeTab === "billing"
                  ? "Transaction History"
                  : "Usage History"}
              </h2>
              <Tabs
                classNames={{
                  tabList:
                    "gap-4 w-fit relative rounded-none p-1.5 rounded-lg bg-neutral-900/10 self-center mb-2",
                  cursor: "w-full bg-primary",
                  tab: "max-w-fit px-0 h-auto",
                  tabContent: "group-data-[selected=true]:text-primary",
                }}
                selectedKey={activeTab}
                onSelectionChange={(key) =>
                  setActiveTab(key as "billing" | "usage")
                }
              >
                <Tab
                  key="billing"
                  className=""
                  title={
                    <div className="flex items-center space-x-2 px-3">
                      <Calendar className="h-4 w-4" />
                      <span>Billing History</span>
                    </div>
                  }
                />
                <Tab
                  key="usage"
                  className=""
                  title={
                    <div className="flex items-center space-x-2 px-3">
                      <Activity className="h-4 w-4" />
                      <span>Usage History</span>
                    </div>
                  }
                />
              </Tabs>
              {/* <span className="text-sm text-gray-400">
                {filteredData.length}{" "}
                {activeTab === "billing" ? "transaction" : "usage"}
                {filteredData.length !== 1 ? "s" : ""}
              </span> */}
            </div>

            {/* Filters */}
            <div className="flex flex-col justify-between sm:flex-row gap-4 w-full">
              <div className="flex gap-4 w-full justify-end">
                <Select
                  className="sm:max-w-xs"
                  classNames={{
                    trigger: "border-neutral-700",
                    value: "text-white",
                  }}
                  placeholder="All Operations"
                  value={operationFilter}
                  onChange={(e) => setOperationFilter(e.target.value)}
                >
                  {getOperationOptions().map((option) => (
                    <SelectItem key={option.key}>{option.label}</SelectItem>
                  ))}
                </Select>
              </div>
            </div>
          </div>
        </CardHeader>

        {isLoading ? (
          <CardBody>
            <Table
              aria-label="History table loading"
              className="bg-transparent"
              classNames={{
                wrapper: "bg-transparent shadow-none p-0 min-h-80",
                th: "bg-neutral-900/5 text-gray-300 border-b border-neutral-700",
                td: "border-b border-neutral-800/50 p-4",
                tbody: "text-white",
              }}
            >
              <TableHeader columns={columns}>
                {(column) => (
                  <TableColumn key={column.uid} className="text-left">
                    {column.name}
                  </TableColumn>
                )}
              </TableHeader>
              <TableBody>
                {[...Array(5)].map((_, i) => (
                  <TableRow key={i}>{renderSkeletonCells()}</TableRow>
                ))}
              </TableBody>
            </Table>
          </CardBody>
        ) : (
          <CardBody>
            {filteredData.length === 0 ? (
              <div className="text-center py-12 min-h-96">
                <div className="text-gray-500 mb-4">
                  {activeTab === "billing" ? (
                    <CreditCard className="h-16 w-16 mx-auto" />
                  ) : (
                    <Activity className="h-16 w-16 mx-auto" />
                  )}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {currentData.length === 0
                    ? `No ${activeTab === "billing" ? "Transactions" : "Usage"} Yet`
                    : `No Matching ${activeTab === "billing" ? "Transactions" : "Usage"}`}
                </h3>
                <p className="text-gray-400">
                  {currentData.length === 0
                    ? `Your ${activeTab} history will appear here once you ${
                        activeTab === "billing"
                          ? "make your first purchase or receive credits"
                          : "start using credits for AI operations"
                      }.`
                    : "Try adjusting your search or filter criteria."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <Table
                  aria-label="History table"
                  className="bg-transparent"
                  classNames={{
                    wrapper: "bg-transparent shadow-none p-0 min-h-80",
                    th: "bg-neutral-900/5 text-gray-300 border-b border-neutral-700",
                    td: "border-b border-neutral-800/50 p-4",
                    tbody: "text-white",
                  }}
                >
                  <TableHeader columns={columns}>
                    {(column) => (
                      <TableColumn key={column.uid} className="text-left">
                        {column.name}
                      </TableColumn>
                    )}
                  </TableHeader>
                  <TableBody items={paginatedData}>
                    {(item) => (
                      <TableRow
                        key={item.id}
                        className="hover:bg-neutral-900/30"
                      >
                        {renderTableCells(item)}
                      </TableRow>
                    )}
                  </TableBody>
                </Table>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center mt-6">
                    <Pagination
                      showControls
                      classNames={{
                        cursor: "bg-primary text-black font-bold",
                      }}
                      page={currentPage}
                      total={totalPages}
                      onChange={setCurrentPage}
                    />
                  </div>
                )}
              </div>
            )}
          </CardBody>
        )}
      </Card>
    </div>
  );
}
