import os
import re

dto_dir = r"e:\Hospital Management System\hospitalbackend\src\main\java\com\hospital\management\hospitalbackend\dto"

for root, dirs, files in os.walk(dto_dir):
    for file in files:
        if file.endswith("Request.java"):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Skip if already validated
            if "jakarta.validation.constraints" in content and "SignUpRequest" not in file and "LoginRequest" not in file:
                continue
                
            # It's a fresh file, we add imports and annotations
            # Find the package line
            lines = content.split('\n')
            new_lines = []
            imports_added = False
            in_class = False
            
            for line in lines:
                if line.startswith("package ") and not imports_added:
                    new_lines.append(line)
                    new_lines.append("\nimport jakarta.validation.constraints.*;\n")
                    imports_added = True
                    continue
                
                if "class " in line:
                    in_class = True
                    new_lines.append(line)
                    continue
                    
                if in_class and ";" in line and not line.strip().startswith("//") and not line.strip().startswith("@"):
                    # Basic heuristic to find field declarations
                    stripped = line.strip()
                    # e.g., private String reason;
                    parts = stripped.strip(";").split()
                    if len(parts) >= 2:
                        field_type = parts[-2]
                        field_name = parts[-1]
                        
                        if field_type == "String":
                            new_lines.append(f'    @NotBlank(message = "{field_name} is required")')
                            if "email" in field_name.lower():
                                new_lines.append(f'    @Email(message = "Must be a valid email")')
                        elif field_type in ["Long", "Integer", "Double", "Boolean", "LocalDate"]:
                            new_lines.append(f'    @NotNull(message = "{field_name} is required")')
                            if field_type in ["Integer", "Long", "Double"]:
                                new_lines.append(f'    @Min(value = 0, message = "{field_name} cannot be negative")')
                
                new_lines.append(line)
                
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write('\n'.join(new_lines))
                
print("Validation annotations added to all DTOs.")
