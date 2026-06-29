import ProductosManager from './ProductosManager';
import { getProductos } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function ProductosAdmin() {
  const productos = await getProductos();
  const demo = !process.env.NEXT_PUBLIC_SUPABASE_URL;
  return <ProductosManager productos={productos} demo={demo} />;
}
