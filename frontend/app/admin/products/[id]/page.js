'use client';

import { use, useEffect, useState } from 'react';
import api from '@/lib/api';
import ProductForm from '@/components/admin/ProductForm';
import { PageLoader } from '@/components/ui/Spinner';
import ErrorState from '@/components/ui/ErrorState';

export default function EditProductPage({ params }) {
  const { id } = use(params);
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/products/admin/${id}`)
      .then(({ data }) => !cancelled && setProduct(data.product))
      .catch((err) => !cancelled && setError(err?.response?.status === 404 ? 'notfound' : 'error'));
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error === 'notfound') return <ErrorState title="Product not found" text="It may have been deleted." />;
  if (error) return <ErrorState onRetry={() => window.location.reload()} />;
  if (!product) return <PageLoader />;
  return <ProductForm product={product} />;
}
