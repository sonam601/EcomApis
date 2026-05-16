#!/bin/bash

# Fix all test files to pass next parameter and use next() instead of rejects.toThrow()
for file in __test__/*.test.js; do
  # Add req.context = {} to beforeEach if not present
  if ! grep -q "req.context = {};" "$file"; then
    sed -i '/req = {/{:a;N;/};/!ba;s/};$/\/\/ context for transactions\n      context: {},\n    };/}' "$file" 2>/dev/null || true
  fi
  
  # Replace all error handling patterns to use next() 
  # Pattern: await FUNC(req, res) with error rejection -> pass next and use next()
  sed -i 's/await \([a-zA-Z]*\)(req, res);$/await \1(req, res, next);/g' "$file"
done

echo "Test files updated"
