import {
  addCustomerCategoryAction,
  deleteCustomerCategoryAction,
  readCustomerCategoryAction,
  updateCustomerCategoryAction,
} from '@/redux/customer/category.actions';
import { createCategoryPageComponent } from '@/components/Category';
import { CustomerCategoryStateTypedef } from '@/redux/customer/category.slice';
import { selectCustomerCategory } from '@/redux/customer';

const CustomerCategories = createCategoryPageComponent<CustomerCategoryStateTypedef>({
  selector: selectCustomerCategory,
  readCategoryAction: readCustomerCategoryAction,
  addCategoryAction: addCustomerCategoryAction,
  deleteCategoryAction: deleteCustomerCategoryAction,
  updateCategoryAction: updateCustomerCategoryAction,
});
export default CustomerCategories;
