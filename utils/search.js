// Search Utilities

// Build Prisma where clause for search
export const buildSearchWhere = (searchTerm, searchFields = []) => {
  if (!searchTerm || searchFields.length === 0) {
    return {};
  }

  const searchConditions = searchFields.map((field) => ({
    [field]: {
      contains: searchTerm,
      mode: "insensitive",
    },
  }));

  return {
    OR: searchConditions,
  };
};

// Combine search with other where conditions
export const combineSearchWithWhere = (
  baseWhere = {},
  searchTerm,
  searchFields = [],
) => {
  const searchWhere = buildSearchWhere(searchTerm, searchFields);

  if (Object.keys(searchWhere).length === 0) {
    return baseWhere;
  }

  if (Object.keys(baseWhere).length === 0) {
    return searchWhere;
  }

  return {
    AND: [baseWhere, searchWhere],
  };
};

// Build full Prisma query options
export const buildPrismaQueryOptions = (options = {}) => {
  const {
    skip,
    take,
    orderBy,
    where = {},
    search,
    searchFields = [],
    select,
    include,
  } = options;

  const queryOptions = {};

  // Add where clause with search
  if (search && searchFields.length > 0) {
    queryOptions.where = combineSearchWithWhere(where, search, searchFields);
  } else if (Object.keys(where).length > 0) {
    queryOptions.where = where;
  }

  // Add pagination
  if (skip !== undefined) {
    queryOptions.skip = skip;
  }
  if (take !== undefined) {
    queryOptions.take = take;
  }

  // Add sorting
  if (orderBy) {
    queryOptions.orderBy = orderBy;
  }

  // Add select or include
  if (select) {
    queryOptions.select = select;
  }
  if (include) {
    queryOptions.include = include;
  }

  return queryOptions;
};

export default {
  buildSearchWhere,
  combineSearchWithWhere,
  buildPrismaQueryOptions,
};
