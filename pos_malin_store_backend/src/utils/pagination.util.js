// ============================================
// Pagination: page ເລີ່ມຈາກ 1
// offset = (page - 1) * limit
// ============================================

export const getPagination = (query) => {
  const page = Math.max(parseInt(query.page) || 1, 1);
  const limit = Math.max(parseInt(query.limit) || 10, 1);
  const offset = (page - 1) * limit;

  return { page, limit, offset };
};

export const getPagingData = (result, page, limit) => {
  const { count: totalItems, rows: data } = result;
  const totalPages = Math.ceil(totalItems / limit);

  return {
    data,
    pagination: {
      totalItems,
      totalPages,
      currentPage: page,
      limit,
    },
  };
};
