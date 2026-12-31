import {
  List,
  Datagrid,
  TextField,
  NumberField,
  EditButton,
  DeleteButton,
  ReferenceField,
  FunctionField,
} from "react-admin";
import Chip from "@mui/material/Chip";

export const ProductList = () => {
  return (
    <List>
      <Datagrid rowClick="edit">
        <TextField source="id" />
        <FunctionField
          label="Image"
          render={(record: { images?: string[]; prName?: string }) =>
            record.images?.[0] ? (
              <img
                src={record.images[0]}
                alt={record.prName || "Product"}
                style={{
                  height: 44,
                  width: 44,
                  objectFit: "cover",
                  borderRadius: 8,
                  border: "1px solid #E2E8F0",
                  background: "#F8FAFC",
                }}
              />
            ) : (
              "-"
            )
          }
        />
        <TextField source="prName" label="Persian Name" />
        <TextField source="enName" label="English Name" />
        <ReferenceField
          source="categoryId"
          reference="category"
          label="Category"
        >
          <TextField source="name" />
        </ReferenceField>
        <ReferenceField source="brandId" reference="brand" label="Brand">
          <TextField source="name" />
        </ReferenceField>
        <NumberField source="price" label="Price" />
        <NumberField source="discount" label="Discount" />
        <NumberField source="quantity" label="On hand" />
        <NumberField source="reservedQuantity" label="Reserved" />
        <FunctionField
          label="Available"
          render={(record: {
            quantity?: number;
            reservedQuantity?: number;
            variants?: Array<{ isDefault?: boolean; isUnlimitedStock?: boolean }>;
          }) => {
            const def =
              record.variants?.find((v) => v.isDefault) ?? record.variants?.[0];
            if (def?.isUnlimitedStock) return "Unlimited";
            return Math.max(
              0,
              (record.quantity ?? 0) - (record.reservedQuantity ?? 0)
            );
          }}
        />
        <FunctionField
          label="Status"
          render={(record: { isActive?: boolean }) => (
            <Chip
              size="small"
              label={record.isActive === false ? "Inactive" : "Active"}
              color={record.isActive === false ? "default" : "success"}
            />
          )}
        />
        <EditButton />
        <DeleteButton />
      </Datagrid>
    </List>
  );
};
