#!/bin/bash
# Verification script for multi-tenant dashboard project

echo "=========================================="
echo "Multi-Tenant Dashboard - Build Verification"
echo "=========================================="
echo ""

echo "✓ Checking project structure..."
directories=(
  "src/api"
  "src/app"
  "src/components"
  "src/config"
  "src/hooks"
  "src/store"
  "src/utils"
  "src/mocks"
  "tests"
  "public"
)

for dir in "${directories[@]}"; do
  if [ -d "$dir" ]; then
    echo "✓ $dir"
  else
    echo "✗ $dir (missing)"
  fi
done

echo ""
echo "✓ Checking core files..."
files=(
  "package.json"
  "tsconfig.json"
  "next.config.js"
  "vitest.config.ts"
  "Dockerfile"
  "docker-compose.yml"
  "submission.json"
  ".env.example"
  "README.md"
  "src/api/client.ts"
  "src/api/msw/handlers.ts"
  "src/store/auth.ts"
  "src/config/permissions.ts"
  "src/hooks/usePermissions.ts"
  "src/app/login/page.tsx"
  "src/app/dashboard/page.tsx"
)

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    echo "✓ $file"
  else
    echo "✗ $file (missing)"
  fi
done

echo ""
echo "✓ Checking test files..."
test_files=(
  "tests/rbac.test.ts"
  "tests/usePermissions.test.ts"
  "tests/authStore.test.ts"
  "tests/validation.test.ts"
  "tests/integration.test.ts"
)

for test_file in "${test_files[@]}"; do
  if [ -f "$test_file" ]; then
    echo "✓ $test_file"
  else
    echo "✗ $test_file (missing)"
  fi
done

echo ""
echo "=========================================="
echo "Setup Instructions"
echo "=========================================="
echo ""
echo "1. Install dependencies:"
echo "   npm install"
echo ""
echo "2. Initialize MSW:"
echo "   npm run prepare:msw"
echo ""
echo "3. Start development server:"
echo "   npm run dev"
echo ""
echo "4. Run tests (in another terminal):"
echo "   npm test -- --coverage"
echo ""
echo "5. Build for production:"
echo "   npm run build"
echo ""
echo "6. Docker deployment:"
echo "   docker-compose up --build"
echo ""
echo "=========================================="
echo "✓ Verification complete!"
echo "=========================================="
