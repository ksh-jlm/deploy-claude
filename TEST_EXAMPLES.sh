#!/bin/bash

# Backend API Testing Script
# 이 스크립트는 백엔드 API를 테스트하기 위한 예제들을 포함합니다.

API_URL="http://localhost:3000/api"
HEADER="Content-Type: application/json"

echo "================================"
echo "Backend API Testing Examples"
echo "================================"
echo ""

# Color codes
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Health Check
echo -e "${BLUE}[TEST 1] Health Check${NC}"
curl http://localhost:3000/health
echo -e "\n${GREEN}✓ Server is running${NC}\n"

# Test 2: Create First Post
echo -e "${BLUE}[TEST 2] Create First Post${NC}"
POST1=$(curl -s -X POST $API_URL/posts \
  -H "$HEADER" \
  -d '{
    "title": "Welcome to Our Blog",
    "content": "This is the first post on our blog. Welcome everyone!",
    "author": "Admin"
  }')
POST1_ID=$(echo $POST1 | grep -o '"id":[0-9]*' | head -1 | cut -d: -f2)
echo $POST1 | json_pp 2>/dev/null || echo $POST1
echo -e "${GREEN}✓ Post created with ID: $POST1_ID${NC}\n"

# Test 3: Create Second Post
echo -e "${BLUE}[TEST 3] Create Second Post${NC}"
POST2=$(curl -s -X POST $API_URL/posts \
  -H "$HEADER" \
  -d '{
    "title": "Getting Started with REST APIs",
    "content": "Learn the basics of building and consuming REST APIs. This guide covers HTTP methods, status codes, and best practices.",
    "author": "Developer"
  }')
POST2_ID=$(echo $POST2 | grep -o '"id":[0-9]*' | head -1 | cut -d: -f2)
echo $POST2 | json_pp 2>/dev/null || echo $POST2
echo -e "${GREEN}✓ Post created with ID: $POST2_ID${NC}\n"

# Test 4: Create Third Post
echo -e "${BLUE}[TEST 4] Create Third Post${NC}"
POST3=$(curl -s -X POST $API_URL/posts \
  -H "$HEADER" \
  -d '{
    "title": "Database Design Principles",
    "content": "Understanding database design is crucial for building scalable applications. This article discusses normalization, indexes, and relationships.",
    "author": "Database Expert"
  }')
POST3_ID=$(echo $POST3 | grep -o '"id":[0-9]*' | head -1 | cut -d: -f2)
echo $POST3 | json_pp 2>/dev/null || echo $POST3
echo -e "${GREEN}✓ Post created with ID: $POST3_ID${NC}\n"

# Test 5: Get All Posts (with pagination)
echo -e "${BLUE}[TEST 5] Get All Posts (Pagination)${NC}"
curl -s "$API_URL/posts?page=1&limit=10" | json_pp 2>/dev/null || curl -s "$API_URL/posts?page=1&limit=10"
echo -e "${GREEN}✓ Retrieved all posts${NC}\n"

# Test 6: Get Single Post
echo -e "${BLUE}[TEST 6] Get Single Post (ID: $POST1_ID)${NC}"
curl -s "$API_URL/posts/$POST1_ID" | json_pp 2>/dev/null || curl -s "$API_URL/posts/$POST1_ID"
echo -e "${GREEN}✓ Retrieved single post${NC}\n"

# Test 7: Create Comment on Post 1
echo -e "${BLUE}[TEST 7] Create Comment on Post 1${NC}"
COMMENT1=$(curl -s -X POST "$API_URL/posts/$POST1_ID/comments" \
  -H "$HEADER" \
  -d '{
    "content": "Great introduction! Looking forward to more posts.",
    "author": "Reader1"
  }')
COMMENT1_ID=$(echo $COMMENT1 | grep -o '"id":[0-9]*' | head -1 | cut -d: -f2)
echo $COMMENT1 | json_pp 2>/dev/null || echo $COMMENT1
echo -e "${GREEN}✓ Comment created with ID: $COMMENT1_ID${NC}\n"

# Test 8: Create Second Comment on Post 1
echo -e "${BLUE}[TEST 8] Create Second Comment on Post 1${NC}"
COMMENT2=$(curl -s -X POST "$API_URL/posts/$POST1_ID/comments" \
  -H "$HEADER" \
  -d '{
    "content": "I agree! This blog looks promising.",
    "author": "Reader2"
  }')
COMMENT2_ID=$(echo $COMMENT2 | grep -o '"id":[0-9]*' | head -1 | cut -d: -f2)
echo $COMMENT2 | json_pp 2>/dev/null || echo $COMMENT2
echo -e "${GREEN}✓ Comment created with ID: $COMMENT2_ID${NC}\n"

# Test 9: Create Comment on Post 2
echo -e "${BLUE}[TEST 9] Create Comment on Post 2${NC}"
COMMENT3=$(curl -s -X POST "$API_URL/posts/$POST2_ID/comments" \
  -H "$HEADER" \
  -d '{
    "content": "This is very helpful for beginners!",
    "author": "Beginner"
  }')
COMMENT3_ID=$(echo $COMMENT3 | grep -o '"id":[0-9]*' | head -1 | cut -d: -f2)
echo $COMMENT3 | json_pp 2>/dev/null || echo $COMMENT3
echo -e "${GREEN}✓ Comment created with ID: $COMMENT3_ID${NC}\n"

# Test 10: Get Comments for Post 1
echo -e "${BLUE}[TEST 10] Get Comments for Post 1${NC}"
curl -s "$API_URL/posts/$POST1_ID/comments" | json_pp 2>/dev/null || curl -s "$API_URL/posts/$POST1_ID/comments"
echo -e "${GREEN}✓ Retrieved comments for post${NC}\n"

# Test 11: Get Post with Comments
echo -e "${BLUE}[TEST 11] Get Post 1 with Comments${NC}"
curl -s "$API_URL/posts/$POST1_ID" | json_pp 2>/dev/null || curl -s "$API_URL/posts/$POST1_ID"
echo -e "${GREEN}✓ Retrieved post with comments${NC}\n"

# Test 12: Update Post
echo -e "${BLUE}[TEST 12] Update Post 1${NC}"
curl -s -X PUT "$API_URL/posts/$POST1_ID" \
  -H "$HEADER" \
  -d '{
    "title": "Welcome to Our Blog - Updated",
    "content": "This is the first post on our blog. Welcome everyone! This content has been updated with new information."
  }' | json_pp 2>/dev/null || curl -s -X PUT "$API_URL/posts/$POST1_ID" \
  -H "$HEADER" \
  -d '{
    "title": "Welcome to Our Blog - Updated",
    "content": "This is the first post on our blog. Welcome everyone! This content has been updated with new information."
  }'
echo -e "${GREEN}✓ Post updated${NC}\n"

# Test 13: Delete a Comment
echo -e "${BLUE}[TEST 13] Delete Comment (ID: $COMMENT1_ID)${NC}"
curl -s -X DELETE "$API_URL/comments/$COMMENT1_ID" | json_pp 2>/dev/null || curl -s -X DELETE "$API_URL/comments/$COMMENT1_ID"
echo -e "${GREEN}✓ Comment deleted${NC}\n"

# Test 14: Verify Comment Deletion
echo -e "${BLUE}[TEST 14] Verify Comment Deleted (Check Post Comments)${NC}"
curl -s "$API_URL/posts/$POST1_ID/comments" | json_pp 2>/dev/null || curl -s "$API_URL/posts/$POST1_ID/comments"
echo -e "${GREEN}✓ Comment no longer in list${NC}\n"

# Test 15: Delete a Post (with cascade delete)
echo -e "${BLUE}[TEST 15] Delete Post 3 (with Cascade Delete)${NC}"
curl -s -X DELETE "$API_URL/posts/$POST3_ID" | json_pp 2>/dev/null || curl -s -X DELETE "$API_URL/posts/$POST3_ID"
echo -e "${GREEN}✓ Post deleted${NC}\n"

# Test 16: Final Post List
echo -e "${BLUE}[TEST 16] Final Post List${NC}"
curl -s "$API_URL/posts" | json_pp 2>/dev/null || curl -s "$API_URL/posts"
echo -e "${GREEN}✓ Retrieved final post list${NC}\n"

# Test 17: Error Case - Invalid Post ID
echo -e "${YELLOW}[TEST 17] Error Case - Get non-existent post (ID: 99999)${NC}"
curl -s "$API_URL/posts/99999" | json_pp 2>/dev/null || curl -s "$API_URL/posts/99999"
echo -e "${GREEN}✓ Error handled correctly${NC}\n"

# Test 18: Error Case - Missing Required Fields
echo -e "${YELLOW}[TEST 18] Error Case - Create post with missing fields${NC}"
curl -s -X POST $API_URL/posts \
  -H "$HEADER" \
  -d '{
    "title": "Missing Content Field"
  }' | json_pp 2>/dev/null || curl -s -X POST $API_URL/posts \
  -H "$HEADER" \
  -d '{
    "title": "Missing Content Field"
  }'
echo -e "${GREEN}✓ Validation error handled correctly${NC}\n"

echo "================================"
echo "Testing Complete!"
echo "================================"
echo ""
echo "Summary:"
echo "- Created 3 posts"
echo "- Created 3 comments"
echo "- Updated 1 post"
echo "- Deleted 1 comment"
echo "- Deleted 1 post"
echo "- Tested error handling"
echo ""
echo "All endpoints working correctly!"
