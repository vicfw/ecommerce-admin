import {
  ArrayInput,
  BooleanInput,
  FormDataConsumer,
  AutocompleteArrayInput,
  AutocompleteInput,
  NumberInput,
  ReferenceArrayInput,
  ReferenceInput,
  required,
  minValue,
  SimpleFormIterator,
  TextInput,
} from "react-admin";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import {
  SwatchOption,
  fieldInputText,
  fieldMatchSuggestion,
} from "../../components/SwatchOption";

export const ProductForm = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ width: { xs: "100%", md: "calc(50% - 8px)" } }}>
          <TextInput
            source="prName"
            label="Persian Name"
            fullWidth
            validate={required()}
          />
        </Box>

        <Box sx={{ width: { xs: "100%", md: "calc(50% - 8px)" } }}>
          <TextInput
            source="enName"
            label="English Name"
            fullWidth
            validate={required()}
          />
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ width: { xs: "100%", md: "calc(50% - 8px)" } }}>
          <ReferenceInput source="categoryId" reference="category" perPage={100}>
            <AutocompleteInput
              optionText="name"
              label="Category"
              fullWidth
              validate={required()}
            />
          </ReferenceInput>
        </Box>

        <Box sx={{ width: { xs: "100%", md: "calc(50% - 8px)" } }}>
          <ReferenceInput source="brandId" reference="brand" perPage={100}>
            <AutocompleteInput optionText="name" label="Brand" fullWidth />
          </ReferenceInput>
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ width: { xs: "100%", md: "calc(50% - 8px)" } }}>
          <NumberInput
            source="price"
            label="Price"
            fullWidth
            validate={[required(), minValue(0)]}
            min={0}
            step={0.01}
          />
        </Box>

        <Box sx={{ width: { xs: "100%", md: "calc(50% - 8px)" } }}>
          <NumberInput
            source="discount"
            label="Discount"
            fullWidth
            validate={minValue(0)}
            min={0}
            step={0.01}
            defaultValue={0}
          />
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ width: { xs: "100%", md: "calc(50% - 8px)" } }}>
          <NumberInput
            source="quantity"
            label="Quantity"
            fullWidth
            validate={[required(), minValue(0)]}
            min={0}
          />
        </Box>

        <Box sx={{ width: { xs: "100%", md: "calc(50% - 8px)" } }}>
          <NumberInput
            source="reservedQuantity"
            label="Reserved"
            fullWidth
            disabled
            defaultValue={0}
          />
        </Box>
      </Box>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ width: { xs: "100%", md: "calc(50% - 8px)" } }}>
          <NumberInput
            source="weight"
            label="Weight"
            fullWidth
            validate={minValue(0)}
            min={0}
            step={0.01}
            defaultValue={0}
          />
        </Box>
        <Box sx={{ width: { xs: "100%", md: "calc(50% - 8px)" } }}>
          <BooleanInput
            source="isActive"
            label="Active (visible on storefront)"
            defaultValue={true}
          />
        </Box>
      </Box>

      <Box sx={{ width: "100%" }}>
        <TextInput
          source="description"
          label="Description"
          fullWidth
          multiline
          rows={4}
        />
      </Box>

      <Box sx={{ width: "100%" }}>
        <ArrayInput source="images" label="Images (first image is primary)">
          <SimpleFormIterator inline>
            <TextInput
              source=""
              label="Image URL"
              helperText="Enter image URL"
              fullWidth
              validate={required()}
            />
          </SimpleFormIterator>
        </ArrayInput>
      </Box>

      <Box sx={{ width: "100%" }}>
        <ReferenceArrayInput source="badges" reference="badge" perPage={50}>
          <AutocompleteArrayInput
            label="Badges"
            optionText={
              <SwatchOption
                imageField="icon"
                labelField="title"
                fallbackAlt="Badge"
              />
            }
            inputText={fieldInputText("title")}
            matchSuggestion={fieldMatchSuggestion("title")}
            fullWidth
          />
        </ReferenceArrayInput>
      </Box>

      <Box sx={{ width: "100%" }}>
        <ReferenceArrayInput source="categoryIds" reference="category" perPage={100}>
          <AutocompleteArrayInput
            label="All Categories (including secondary)"
            optionText="name"
            fullWidth
          />
        </ReferenceArrayInput>
      </Box>

      <FormDataConsumer>
        {({ formData }) => {
          const variants = Array.isArray(formData?.variants)
            ? formData.variants
            : [];
          if (variants.length === 0) return null;

          return (
            <Box
              sx={{
                width: "100%",
                p: 2,
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                Variants ({variants.length})
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Title</TableCell>
                    <TableCell>SKU</TableCell>
                    <TableCell>Price</TableCell>
                    <TableCell>Selling Price</TableCell>
                    <TableCell>Stock</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {variants.map((v: any) => (
                    <TableRow key={v.id}>
                      <TableCell>{v.title}{v.isDefault ? " (Default)" : ""}</TableCell>
                      <TableCell>{v.sku || "-"}</TableCell>
                      <TableCell>{Number(v.price).toLocaleString()}</TableCell>
                      <TableCell>{Number(v.sellingPrice).toLocaleString()}</TableCell>
                      <TableCell>
                        {v.isUnlimitedStock ? "Unlimited" : v.stock}
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={v.isActive ? "Active" : "Inactive"}
                          color={v.isActive ? "success" : "default"}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          );
        }}
      </FormDataConsumer>
    </Box>
  );
};
