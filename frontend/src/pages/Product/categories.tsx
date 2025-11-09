import {
  addProductCategoryAction,
  deleteProductCategoryAction,
  readProductCategoryAction,
  updateProductCategoryAction,
} from '@/redux/product/category.actions';
import { selectProductCategory } from '@/redux/product';
import { createCategoryPageComponent } from '@/components/Category';
import { ProductCategoriesStateTypedef } from '@/redux/product/category.slice';

const ProductCategories = createCategoryPageComponent<ProductCategoriesStateTypedef>({
  selector: selectProductCategory,
  readCategoryAction: readProductCategoryAction,
  addCategoryAction: addProductCategoryAction,
  deleteCategoryAction: deleteProductCategoryAction,
  updateCategoryAction: updateProductCategoryAction,
});
export default ProductCategories;
