import { Router } from "express";
import { getSupabaseClient } from "../storage/database/supabase-client.js";

const router = Router();
const client = getSupabaseClient();

// 获取分类列表（树形结构 - 简化版返回平铺列表）
router.get("/", async (req, res) => {
  try {
    const { data, error } = await client
      .from("categories")
      .select("*")
      .order("name");

    if (error) throw new Error(`查询失败: ${error.message}`);

    // 构建简单的树形结构
    const buildTree = (categories: any[], parentId: any = null): any[] => {
      return categories
        .filter((c) => c.parent_id === parentId)
        .map((c) => ({
          ...c,
          children: buildTree(categories, c.id),
        }));
    };

    const tree = buildTree(data || []);
    res.json({ data: tree });
  } catch (error) {
    console.error("Error fetching categories:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// 获取平铺分类列表（用于选择器）
router.get("/flat", async (req, res) => {
  try {
    const { data, error } = await client
      .from("categories")
      .select("id, name, parent_id")
      .order("name");

    if (error) throw new Error(`查询失败: ${error.message}`);

    // 构建完整路径
    const buildPath = (categories: any[], category: any, path: string): any => {
      const fullPath = path ? `${path} > ${category.name}` : category.name;
      const children = categories
        .filter((c) => c.parent_id === category.id)
        .map((c) => buildPath(categories, c, fullPath));
      
      return {
        id: category.id,
        name: category.name,
        full_path: fullPath,
        level: path ? path.split(" > ").length : 0,
        children,
      };
    };

    const result: any[] = [];
    const rootCategories = (data || []).filter((c) => !c.parent_id);
    
    const flattenTree = (nodes: any[]) => {
      nodes.forEach((node) => {
        result.push({
          id: node.id,
          name: node.name,
          full_path: node.full_path,
          level: node.level,
        });
        if (node.children?.length) {
          flattenTree(node.children);
        }
      });
    };

    rootCategories.forEach((c) => {
      const tree = buildPath(data || [], c, "");
      flattenTree([tree]);
    });

    res.json({ data: result.sort((a, b) => a.full_path.localeCompare(b.full_path)) });
  } catch (error) {
    console.error("Error fetching flat categories:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// 新增分类
router.post("/", async (req, res) => {
  try {
    const { name, parentId } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ error: "分类名称不能为空" });
    }

    const insertData: any = { name: name.trim() };
    if (parentId) insertData.parent_id = parentId;

    const { data, error } = await client
      .from("categories")
      .insert(insertData)
      .select()
      .single();

    if (error) throw new Error(`创建失败: ${error.message}`);

    res.status(201).json({ data });
  } catch (error: any) {
    console.error("Error creating category:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// 删除分类
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // 检查是否有子分类
    const { data: children, error: childError } = await client
      .from("categories")
      .select("id")
      .eq("parent_id", id)
      .maybeSingle();

    if (childError) throw new Error(`查询失败: ${childError.message}`);
    if (children) {
      return res.status(400).json({ error: "请先删除子分类" });
    }

    // 检查是否有关联案例
    const { data: cases, error: caseError } = await client
      .from("cases")
      .select("id")
      .eq("category_id", id)
      .maybeSingle();

    if (caseError) throw new Error(`查询失败: ${caseError.message}`);
    if (cases) {
      return res.status(400).json({ error: "该分类下有关联案例，请先转移或删除" });
    }

    const { error } = await client.from("categories").delete().eq("id", id);
    if (error) throw new Error(`删除失败: ${error.message}`);

    res.json({ message: "分类删除成功" });
  } catch (error: any) {
    console.error("Error deleting category:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

export default router;
