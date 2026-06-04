import { Router } from "express";
import { getSupabaseClient } from "../storage/database/supabase-client.js";

const router = Router();
const client = getSupabaseClient();

// 获取案例列表（支持搜索、分类筛选、分页）
router.get("/", async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 50);
    const offset = (page - 1) * limit;
    const { categoryId, keyword, tag } = req.query;

    let query = client.from("cases").select("*", { count: "exact" });

    // 分类筛选
    if (categoryId) {
      query = query.eq("category_id", categoryId);
    }

    // 标签筛选
    if (tag) {
      query = query.contains("tags", [tag]);
    }

    // 关键词搜索（标题、内容）
    if (keyword) {
      query = query.or(`title.ilike.%${keyword}%,content.ilike.%${keyword}%`);
    }

    // 排序和分页
    query = query.order("created_at", { ascending: false }).range(offset, offset + limit - 1);

    const { data, error, count } = await query;
    if (error) throw new Error(`查询失败: ${error.message}`);

    res.json({
      data: data || [],
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching cases:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// 获取所有标签（用于筛选）
router.get("/tags", async (req, res) => {
  try {
    const { data, error } = await client
      .from("cases")
      .select("tags")
      .not("tags", "is", null)
      .not("tags", "eq", "{}");

    if (error) throw new Error(`查询失败: ${error.message}`);

    // 合并所有标签并去重
    const allTags = new Set<string>();
    (data || []).forEach((item: any) => {
      if (item.tags && Array.isArray(item.tags)) {
        item.tags.forEach((t: string) => {
          if (t) allTags.add(t);
        });
      }
    });

    res.json({ data: Array.from(allTags).sort() });
  } catch (error) {
    console.error("Error fetching tags:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// 获取单个案例
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await client
      .from("cases")
      .select("*, categories(name)")
      .eq("id", id)
      .maybeSingle();

    if (error) throw new Error(`查询失败: ${error.message}`);
    if (!data) return res.status(404).json({ error: "Case not found" });

    res.json({ data });
  } catch (error) {
    console.error("Error fetching case:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// 新增案例
router.post("/", async (req, res) => {
  try {
    const { title, summary, content, categoryId, tags } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ error: "标题不能为空" });
    }
    if (!content?.trim()) {
      return res.status(400).json({ error: "内容不能为空" });
    }

    const insertData: any = {
      title: title.trim(),
      content: content.trim(),
    };

    if (summary) insertData.summary = summary.trim();
    if (categoryId) insertData.category_id = categoryId;
    if (tags && Array.isArray(tags)) insertData.tags = tags;

    const { data, error } = await client
      .from("cases")
      .insert(insertData)
      .select()
      .single();

    if (error) throw new Error(`创建失败: ${error.message}`);

    res.status(201).json({ data });
  } catch (error: any) {
    console.error("Error creating case:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// 更新案例
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, summary, content, categoryId, tags } = req.body;

    const updateData: any = {};
    if (title !== undefined) updateData.title = title.trim();
    if (summary !== undefined) updateData.summary = summary.trim();
    if (content !== undefined) updateData.content = content.trim();
    if (categoryId !== undefined) updateData.category_id = categoryId || null;
    if (tags !== undefined) updateData.tags = tags;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    const { data, error } = await client
      .from("cases")
      .update({ ...updateData, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw new Error(`更新失败: ${error.message}`);
    if (!data) return res.status(404).json({ error: "Case not found" });

    res.json({ data });
  } catch (error: any) {
    console.error("Error updating case:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// 删除案例
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { error } = await client.from("cases").delete().eq("id", id);

    if (error) throw new Error(`删除失败: ${error.message}`);

    res.json({ message: "Case deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting case:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

export default router;
