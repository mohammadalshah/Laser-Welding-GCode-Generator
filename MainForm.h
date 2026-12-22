#pragma once
namespace GCodeGenerator {

	using namespace System;
	using namespace System::ComponentModel;
	using namespace System::Collections;
	using namespace System::Collections::Generic;
	using namespace System::Windows::Forms;
	using namespace System::Data;
	using namespace System::Drawing;
	using namespace System::Drawing::Drawing2D;
	using namespace System::IO;
	using namespace System::Xml;
	using namespace System::Diagnostics;
	using namespace System::Globalization;
	using namespace System::Text::RegularExpressions;

	/// <summary>
	/// Summary for MainForm
	/// </summary>
	public ref class MainForm : public System::Windows::Forms::Form
	{
	public:
		MainForm(void)
		{
			InitializeComponent();
			InitializeIndustrialTheme();
			InitializePreviewControls();
			InitializeTextBoxHandlers();
			//
			//TODO: Add the constructor code here
			//
		}

	protected:
		/// <summary>
		/// Clean up any resources being used.
		/// </summary>
		~MainForm()
		{
			if (components)
			{
				delete components;
			}
		}
	private: System::Windows::Forms::TabControl^ tabControl1;
	private: System::Windows::Forms::TabPage^ tabPageSquare15X15;
	private: System::Windows::Forms::TabPage^ tabPageSmallShape;
	private: System::Windows::Forms::TabPage^ tabPageAbout;
	private: System::Windows::Forms::Label^ labelOverlapping;
	private: System::Windows::Forms::Label^ labelWaitingTime;
	private: System::Windows::Forms::Label^ labelLaserSpeed;
	private: System::Windows::Forms::TextBox^ textBoxLaserSpeed;
	private: System::Windows::Forms::TextBox^ textBoxOverlapping;
	private: System::Windows::Forms::TextBox^ textBoxWaitingTime;


	private: System::Windows::Forms::Button^ buttonResult;
	private: System::Windows::Forms::TextBox^ textBox1;


	private: System::Windows::Forms::Label^ labelLaserSpeedTab2;
	private: System::Windows::Forms::Label^ labelOverlappingTab2;
	private: System::Windows::Forms::Label^ labelWidthTab2;
	private: System::Windows::Forms::Label^ labelLengthTab2;
	private: System::Windows::Forms::TextBox^ textBoxLaserSpeedTab2;
	private: System::Windows::Forms::TextBox^ textBoxOverlappingTab2;
	private: System::Windows::Forms::TextBox^ textBoxWidthTab2;
	private: System::Windows::Forms::TextBox^ textBoxLengthTab2;
	private: System::Windows::Forms::Button^ buttonGCodeTab2;
	private: System::Windows::Forms::CheckBox^ checkBoxTD;
	private: System::Windows::Forms::CheckBox^ checkBoxRL;
	private: System::Windows::Forms::TextBox^ textBoxResultsTab2;



	private: System::Windows::Forms::TableLayoutPanel^ tableLayoutPanelAbout;
	private: System::Windows::Forms::Label^ labelAbout;
	private: System::Windows::Forms::Label^ labelAboutVersion;
	private: System::Windows::Forms::Label^ labelAboutSummary;
	private: System::Windows::Forms::Label^ labelAboutGridHeading;
	private: System::Windows::Forms::Label^ labelAboutGrid;
	private: System::Windows::Forms::Label^ labelAboutShapeHeading;
	private: System::Windows::Forms::Label^ labelAboutShape;
	private: System::Windows::Forms::Label^ labelAboutPreviewHeading;
	private: System::Windows::Forms::Label^ labelAboutPreview;
	private: System::Windows::Forms::Label^ labelAboutExportHeading;
	private: System::Windows::Forms::Label^ labelAboutExport;
	private: System::Windows::Forms::Label^ labelAboutDeveloperHeading;
	private: System::Windows::Forms::Label^ labelAboutDeveloper;
	private: System::Windows::Forms::Label^ labelAboutContactHeading;
	private: System::Windows::Forms::Label^ labelAboutLicenseHeading;
	private: System::Windows::Forms::Label^ labelAboutContact;
	private: System::Windows::Forms::Label^ labelAboutLicense;
	private: System::Windows::Forms::Button^ buttonSaveFile1;
	private: System::Windows::Forms::Button^ buttonSaveFile2;
	private: System::Windows::Forms::Label^ label1;
	private: System::Windows::Forms::ToolTip^ toolTip1;
	private: System::Windows::Forms::ColorDialog^ colorDialog1;
	private: System::Windows::Forms::PictureBox^ pictureBoxPreviewTab1;
	private: System::Windows::Forms::PictureBox^ pictureBoxPreviewTab2;
	private: System::Windows::Forms::Button^ buttonAnimateTab1;
	private: System::Windows::Forms::Button^ buttonAnimateTab2;
	private: System::Windows::Forms::Label^ labelPreviewTab1;
	private: System::Windows::Forms::Label^ labelPreviewTab2;
	private: System::Windows::Forms::Timer^ timerPreviewTab1;
	private: System::Windows::Forms::Timer^ timerPreviewTab2;
	private: System::Collections::Generic::List<System::Drawing::PointF>^ previewPointsTab1;
	private: System::Collections::Generic::List<System::Drawing::PointF>^ previewPointsTab2;
	private: int previewIndexTab1;
	private: int previewIndexTab2;
	private: System::Text::RegularExpressions::Regex^ axisRegexX;
	private: System::Text::RegularExpressions::Regex^ axisRegexY;



	private: System::ComponentModel::IContainer^ components;






	protected:



	private:
		/// <summary>
		/// Required designer variable.
		/// </summary>


#pragma region Windows Form Designer generated code
		/// <summary>
		/// Required method for Designer support - do not modify
		/// the contents of this method with the code editor.
		/// </summary>
		void InitializeComponent(void)
		{
			this->components = (gcnew System::ComponentModel::Container());
			System::ComponentModel::ComponentResourceManager^ resources = (gcnew System::ComponentModel::ComponentResourceManager(MainForm::typeid));
			this->tabControl1 = (gcnew System::Windows::Forms::TabControl());
			this->tabPageSquare15X15 = (gcnew System::Windows::Forms::TabPage());
			this->buttonAnimateTab1 = (gcnew System::Windows::Forms::Button());
			this->pictureBoxPreviewTab1 = (gcnew System::Windows::Forms::PictureBox());
			this->labelPreviewTab1 = (gcnew System::Windows::Forms::Label());
			this->label1 = (gcnew System::Windows::Forms::Label());
			this->buttonSaveFile1 = (gcnew System::Windows::Forms::Button());
			this->textBox1 = (gcnew System::Windows::Forms::TextBox());
			this->buttonResult = (gcnew System::Windows::Forms::Button());
			this->textBoxOverlapping = (gcnew System::Windows::Forms::TextBox());
			this->textBoxWaitingTime = (gcnew System::Windows::Forms::TextBox());
			this->textBoxLaserSpeed = (gcnew System::Windows::Forms::TextBox());
			this->labelOverlapping = (gcnew System::Windows::Forms::Label());
			this->labelWaitingTime = (gcnew System::Windows::Forms::Label());
			this->labelLaserSpeed = (gcnew System::Windows::Forms::Label());
			this->tabPageSmallShape = (gcnew System::Windows::Forms::TabPage());
			this->buttonAnimateTab2 = (gcnew System::Windows::Forms::Button());
			this->pictureBoxPreviewTab2 = (gcnew System::Windows::Forms::PictureBox());
			this->labelPreviewTab2 = (gcnew System::Windows::Forms::Label());
			this->buttonSaveFile2 = (gcnew System::Windows::Forms::Button());
			this->textBoxResultsTab2 = (gcnew System::Windows::Forms::TextBox());
			this->buttonGCodeTab2 = (gcnew System::Windows::Forms::Button());
			this->checkBoxTD = (gcnew System::Windows::Forms::CheckBox());
			this->checkBoxRL = (gcnew System::Windows::Forms::CheckBox());
			this->textBoxLaserSpeedTab2 = (gcnew System::Windows::Forms::TextBox());
			this->textBoxOverlappingTab2 = (gcnew System::Windows::Forms::TextBox());
			this->textBoxWidthTab2 = (gcnew System::Windows::Forms::TextBox());
			this->textBoxLengthTab2 = (gcnew System::Windows::Forms::TextBox());
			this->labelLaserSpeedTab2 = (gcnew System::Windows::Forms::Label());
			this->labelOverlappingTab2 = (gcnew System::Windows::Forms::Label());
			this->labelWidthTab2 = (gcnew System::Windows::Forms::Label());
			this->labelLengthTab2 = (gcnew System::Windows::Forms::Label());
			this->tabPageAbout = (gcnew System::Windows::Forms::TabPage());
			this->tableLayoutPanelAbout = (gcnew System::Windows::Forms::TableLayoutPanel());
			this->labelAbout = (gcnew System::Windows::Forms::Label());
			this->labelAboutVersion = (gcnew System::Windows::Forms::Label());
			this->labelAboutSummary = (gcnew System::Windows::Forms::Label());
			this->labelAboutGridHeading = (gcnew System::Windows::Forms::Label());
			this->labelAboutGrid = (gcnew System::Windows::Forms::Label());
			this->labelAboutShapeHeading = (gcnew System::Windows::Forms::Label());
			this->labelAboutShape = (gcnew System::Windows::Forms::Label());
			this->labelAboutPreviewHeading = (gcnew System::Windows::Forms::Label());
			this->labelAboutPreview = (gcnew System::Windows::Forms::Label());
			this->labelAboutExportHeading = (gcnew System::Windows::Forms::Label());
			this->labelAboutExport = (gcnew System::Windows::Forms::Label());
			this->labelAboutDeveloperHeading = (gcnew System::Windows::Forms::Label());
			this->labelAboutDeveloper = (gcnew System::Windows::Forms::Label());
			this->labelAboutContactHeading = (gcnew System::Windows::Forms::Label());
			this->labelAboutContact = (gcnew System::Windows::Forms::Label());
			this->labelAboutLicenseHeading = (gcnew System::Windows::Forms::Label());
			this->labelAboutLicense = (gcnew System::Windows::Forms::Label());
			this->toolTip1 = (gcnew System::Windows::Forms::ToolTip(this->components));
			this->colorDialog1 = (gcnew System::Windows::Forms::ColorDialog());
			this->tabControl1->SuspendLayout();
			this->tabPageSquare15X15->SuspendLayout();
			(cli::safe_cast<System::ComponentModel::ISupportInitialize^>(this->pictureBoxPreviewTab1))->BeginInit();
			this->tabPageSmallShape->SuspendLayout();
			(cli::safe_cast<System::ComponentModel::ISupportInitialize^>(this->pictureBoxPreviewTab2))->BeginInit();
			this->tabPageAbout->SuspendLayout();
			this->tableLayoutPanelAbout->SuspendLayout();
			this->SuspendLayout();
			// 
			// tabControl1
			// 
			this->tabControl1->Controls->Add(this->tabPageSquare15X15);
			this->tabControl1->Controls->Add(this->tabPageSmallShape);
			this->tabControl1->Controls->Add(this->tabPageAbout);
			this->tabControl1->Dock = System::Windows::Forms::DockStyle::Fill;
			this->tabControl1->Location = System::Drawing::Point(0, 0);
			this->tabControl1->Margin = System::Windows::Forms::Padding(3, 5, 3, 5);
			this->tabControl1->Name = L"tabControl1";
			this->tabControl1->SelectedIndex = 0;
			this->tabControl1->Size = System::Drawing::Size(839, 553);
			this->tabControl1->TabIndex = 0;
			// 
			// tabPageSquare15X15
			// 
			this->tabPageSquare15X15->Controls->Add(this->buttonAnimateTab1);
			this->tabPageSquare15X15->Controls->Add(this->pictureBoxPreviewTab1);
			this->tabPageSquare15X15->Controls->Add(this->labelPreviewTab1);
			this->tabPageSquare15X15->Controls->Add(this->label1);
			this->tabPageSquare15X15->Controls->Add(this->buttonSaveFile1);
			this->tabPageSquare15X15->Controls->Add(this->textBox1);
			this->tabPageSquare15X15->Controls->Add(this->buttonResult);
			this->tabPageSquare15X15->Controls->Add(this->textBoxOverlapping);
			this->tabPageSquare15X15->Controls->Add(this->textBoxWaitingTime);
			this->tabPageSquare15X15->Controls->Add(this->textBoxLaserSpeed);
			this->tabPageSquare15X15->Controls->Add(this->labelOverlapping);
			this->tabPageSquare15X15->Controls->Add(this->labelWaitingTime);
			this->tabPageSquare15X15->Controls->Add(this->labelLaserSpeed);
			this->tabPageSquare15X15->Location = System::Drawing::Point(4, 34);
			this->tabPageSquare15X15->Margin = System::Windows::Forms::Padding(3, 5, 3, 5);
			this->tabPageSquare15X15->Name = L"tabPageSquare15X15";
			this->tabPageSquare15X15->Padding = System::Windows::Forms::Padding(3, 5, 3, 5);
			this->tabPageSquare15X15->Size = System::Drawing::Size(831, 515);
			this->tabPageSquare15X15->TabIndex = 0;
			this->tabPageSquare15X15->Text = L"Square grid";
			this->tabPageSquare15X15->UseVisualStyleBackColor = true;
			// 
			// buttonAnimateTab1
			// 
			this->buttonAnimateTab1->Location = System::Drawing::Point(708, 145);
			this->buttonAnimateTab1->Name = L"buttonAnimateTab1";
			this->buttonAnimateTab1->Size = System::Drawing::Size(110, 50);
			this->buttonAnimateTab1->TabIndex = 15;
			this->buttonAnimateTab1->Text = L"Animate";
			this->buttonAnimateTab1->UseVisualStyleBackColor = true;
			this->buttonAnimateTab1->Click += gcnew System::EventHandler(this, &MainForm::buttonAnimateTab1_Click);
			// 
			// pictureBoxPreviewTab1
			// 
			this->pictureBoxPreviewTab1->BackColor = System::Drawing::Color::White;
			this->pictureBoxPreviewTab1->BorderStyle = System::Windows::Forms::BorderStyle::FixedSingle;
			this->pictureBoxPreviewTab1->Location = System::Drawing::Point(550, 233);
			this->pictureBoxPreviewTab1->Name = L"pictureBoxPreviewTab1";
			this->pictureBoxPreviewTab1->Size = System::Drawing::Size(266, 275);
			this->pictureBoxPreviewTab1->TabIndex = 14;
			this->pictureBoxPreviewTab1->TabStop = false;
			// 
			// labelPreviewTab1
			// 
			this->labelPreviewTab1->AutoSize = true;
			this->labelPreviewTab1->Location = System::Drawing::Point(550, 204);
			this->labelPreviewTab1->Name = L"labelPreviewTab1";
			this->labelPreviewTab1->Size = System::Drawing::Size(252, 25);
			this->labelPreviewTab1->TabIndex = 13;
			this->labelPreviewTab1->Text = L"Track Preview / Визуализация";
			// 
			// label1
			// 
			this->label1->AutoSize = true;
			this->label1->Cursor = System::Windows::Forms::Cursors::Hand;
			this->label1->Font = (gcnew System::Drawing::Font(L"Arial Nova Cond", 12, System::Drawing::FontStyle::Bold, System::Drawing::GraphicsUnit::Point,
				static_cast<System::Byte>(204)));
			this->label1->Location = System::Drawing::Point(754, 17);
			this->label1->Name = L"label1";
			this->label1->Size = System::Drawing::Size(29, 25);
			this->label1->TabIndex = 12;
			this->label1->Text = L" ! ";
			this->toolTip1->SetToolTip(this->label1, L"You can use \",\" or \".\" as a decimal separator. / Можно использовать запятую или т"
				L"очку.");
			// 
			// buttonSaveFile1
			// 
			this->buttonSaveFile1->Font = (gcnew System::Drawing::Font(L"Arial Nova Cond", 12, System::Drawing::FontStyle::Bold, System::Drawing::GraphicsUnit::Point,
				static_cast<System::Byte>(204)));
			this->buttonSaveFile1->Location = System::Drawing::Point(569, 145);
			this->buttonSaveFile1->Name = L"buttonSaveFile1";
			this->buttonSaveFile1->Size = System::Drawing::Size(110, 50);
			this->buttonSaveFile1->TabIndex = 11;
			this->buttonSaveFile1->Text = L"Save";
			this->buttonSaveFile1->UseVisualStyleBackColor = true;
			this->buttonSaveFile1->Click += gcnew System::EventHandler(this, &MainForm::buttonSaveFile1_Click);
			// 
			// textBox1
			// 
			this->textBox1->Anchor = static_cast<System::Windows::Forms::AnchorStyles>(((System::Windows::Forms::AnchorStyles::Top | System::Windows::Forms::AnchorStyles::Bottom)
				| System::Windows::Forms::AnchorStyles::Left));
			this->textBox1->Location = System::Drawing::Point(13, 214);
			this->textBox1->Multiline = true;
			this->textBox1->Name = L"textBox1";
			this->textBox1->ScrollBars = System::Windows::Forms::ScrollBars::Vertical;
			this->textBox1->Size = System::Drawing::Size(525, 298);
			this->textBox1->TabIndex = 10;
			// 
			// buttonResult
			// 
			this->buttonResult->BackColor = System::Drawing::Color::Transparent;
			this->buttonResult->FlatAppearance->BorderSize = 0;
			this->buttonResult->Font = (gcnew System::Drawing::Font(L"Arial Nova Cond", 12, System::Drawing::FontStyle::Bold, System::Drawing::GraphicsUnit::Point,
				static_cast<System::Byte>(204)));
			this->buttonResult->ForeColor = System::Drawing::SystemColors::ControlText;
			this->buttonResult->Location = System::Drawing::Point(13, 145);
			this->buttonResult->Name = L"buttonResult";
			this->buttonResult->Size = System::Drawing::Size(110, 50);
			this->buttonResult->TabIndex = 6;
			this->buttonResult->Text = L"G-Code";
			this->buttonResult->UseVisualStyleBackColor = false;
			this->buttonResult->Click += gcnew System::EventHandler(this, &MainForm::buttonResult_Click);
			// 
			// textBoxOverlapping
			// 
			this->textBoxOverlapping->Location = System::Drawing::Point(549, 96);
			this->textBoxOverlapping->Name = L"textBoxOverlapping";
			this->textBoxOverlapping->Size = System::Drawing::Size(147, 32);
			this->textBoxOverlapping->TabIndex = 5;
			// 
			// textBoxWaitingTime
			// 
			this->textBoxWaitingTime->Location = System::Drawing::Point(549, 53);
			this->textBoxWaitingTime->Name = L"textBoxWaitingTime";
			this->textBoxWaitingTime->Size = System::Drawing::Size(147, 32);
			this->textBoxWaitingTime->TabIndex = 4;
			// 
			// textBoxLaserSpeed
			// 
			this->textBoxLaserSpeed->AcceptsReturn = true;
			this->textBoxLaserSpeed->Location = System::Drawing::Point(549, 10);
			this->textBoxLaserSpeed->Name = L"textBoxLaserSpeed";
			this->textBoxLaserSpeed->Size = System::Drawing::Size(147, 32);
			this->textBoxLaserSpeed->TabIndex = 3;
			// 
			// labelOverlapping
			// 
			this->labelOverlapping->AutoSize = true;
			this->labelOverlapping->ImageAlign = System::Drawing::ContentAlignment::MiddleLeft;
			this->labelOverlapping->Location = System::Drawing::Point(8, 103);
			this->labelOverlapping->Name = L"labelOverlapping";
			this->labelOverlapping->Size = System::Drawing::Size(318, 25);
			this->labelOverlapping->TabIndex = 2;
			this->labelOverlapping->Text = L"Overlapping (mm) – перекрытие (мм)";
			// 
			// labelWaitingTime
			// 
			this->labelWaitingTime->AutoSize = true;
			this->labelWaitingTime->ImageAlign = System::Drawing::ContentAlignment::MiddleLeft;
			this->labelWaitingTime->Location = System::Drawing::Point(8, 59);
			this->labelWaitingTime->Name = L"labelWaitingTime";
			this->labelWaitingTime->Size = System::Drawing::Size(330, 25);
			this->labelWaitingTime->TabIndex = 1;
			this->labelWaitingTime->Text = L"Waiting Time (s) – время ожидания (с)";
			// 
			// labelLaserSpeed
			// 
			this->labelLaserSpeed->AutoSize = true;
			this->labelLaserSpeed->ImageAlign = System::Drawing::ContentAlignment::MiddleLeft;
			this->labelLaserSpeed->Location = System::Drawing::Point(8, 17);
			this->labelLaserSpeed->Name = L"labelLaserSpeed";
			this->labelLaserSpeed->Size = System::Drawing::Size(433, 25);
			this->labelLaserSpeed->TabIndex = 0;
			this->labelLaserSpeed->Text = L"Laser Speed (mm/min) – скорость лазера (мм/мин)";
			// 
			// tabPageSmallShape
			// 
			this->tabPageSmallShape->Controls->Add(this->buttonAnimateTab2);
			this->tabPageSmallShape->Controls->Add(this->pictureBoxPreviewTab2);
			this->tabPageSmallShape->Controls->Add(this->labelPreviewTab2);
			this->tabPageSmallShape->Controls->Add(this->buttonSaveFile2);
			this->tabPageSmallShape->Controls->Add(this->textBoxResultsTab2);
			this->tabPageSmallShape->Controls->Add(this->buttonGCodeTab2);
			this->tabPageSmallShape->Controls->Add(this->checkBoxTD);
			this->tabPageSmallShape->Controls->Add(this->checkBoxRL);
			this->tabPageSmallShape->Controls->Add(this->textBoxLaserSpeedTab2);
			this->tabPageSmallShape->Controls->Add(this->textBoxOverlappingTab2);
			this->tabPageSmallShape->Controls->Add(this->textBoxWidthTab2);
			this->tabPageSmallShape->Controls->Add(this->textBoxLengthTab2);
			this->tabPageSmallShape->Controls->Add(this->labelLaserSpeedTab2);
			this->tabPageSmallShape->Controls->Add(this->labelOverlappingTab2);
			this->tabPageSmallShape->Controls->Add(this->labelWidthTab2);
			this->tabPageSmallShape->Controls->Add(this->labelLengthTab2);
			this->tabPageSmallShape->Location = System::Drawing::Point(4, 34);
			this->tabPageSmallShape->Margin = System::Windows::Forms::Padding(3, 5, 3, 5);
			this->tabPageSmallShape->Name = L"tabPageSmallShape";
			this->tabPageSmallShape->Padding = System::Windows::Forms::Padding(3, 5, 3, 5);
			this->tabPageSmallShape->Size = System::Drawing::Size(831, 515);
			this->tabPageSmallShape->TabIndex = 1;
			this->tabPageSmallShape->Text = L"Small Shape";
			this->tabPageSmallShape->UseVisualStyleBackColor = true;
			// 
			// buttonAnimateTab2
			// 
			this->buttonAnimateTab2->Location = System::Drawing::Point(661, 228);
			this->buttonAnimateTab2->Name = L"buttonAnimateTab2";
			this->buttonAnimateTab2->Size = System::Drawing::Size(149, 50);
			this->buttonAnimateTab2->TabIndex = 18;
			this->buttonAnimateTab2->Text = L"Animate";
			this->buttonAnimateTab2->UseVisualStyleBackColor = true;
			this->buttonAnimateTab2->Click += gcnew System::EventHandler(this, &MainForm::buttonAnimateTab2_Click);
			// 
			// pictureBoxPreviewTab2
			// 
			this->pictureBoxPreviewTab2->BackColor = System::Drawing::Color::White;
			this->pictureBoxPreviewTab2->BorderStyle = System::Windows::Forms::BorderStyle::FixedSingle;
			this->pictureBoxPreviewTab2->Location = System::Drawing::Point(550, 326);
			this->pictureBoxPreviewTab2->Name = L"pictureBoxPreviewTab2";
			this->pictureBoxPreviewTab2->Size = System::Drawing::Size(260, 181);
			this->pictureBoxPreviewTab2->TabIndex = 17;
			this->pictureBoxPreviewTab2->TabStop = false;
			// 
			// labelPreviewTab2
			// 
			this->labelPreviewTab2->AutoSize = true;
			this->labelPreviewTab2->Location = System::Drawing::Point(550, 298);
			this->labelPreviewTab2->Name = L"labelPreviewTab2";
			this->labelPreviewTab2->Size = System::Drawing::Size(252, 25);
			this->labelPreviewTab2->TabIndex = 16;
			this->labelPreviewTab2->Text = L"Track Preview / Визуализация";
			// 
			// buttonSaveFile2
			// 
			this->buttonSaveFile2->Font = (gcnew System::Drawing::Font(L"Arial Nova Cond", 12, System::Drawing::FontStyle::Bold, System::Drawing::GraphicsUnit::Point,
				static_cast<System::Byte>(204)));
			this->buttonSaveFile2->Location = System::Drawing::Point(529, 228);
			this->buttonSaveFile2->Name = L"buttonSaveFile2";
			this->buttonSaveFile2->Size = System::Drawing::Size(110, 50);
			this->buttonSaveFile2->TabIndex = 15;
			this->buttonSaveFile2->Text = L"Save";
			this->buttonSaveFile2->UseVisualStyleBackColor = true;
			this->buttonSaveFile2->Click += gcnew System::EventHandler(this, &MainForm::buttonSaveFile2_Click);
			// 
			// textBoxResultsTab2
			// 
			this->textBoxResultsTab2->Anchor = static_cast<System::Windows::Forms::AnchorStyles>(((System::Windows::Forms::AnchorStyles::Top | System::Windows::Forms::AnchorStyles::Bottom)
				| System::Windows::Forms::AnchorStyles::Left));
			this->textBoxResultsTab2->Location = System::Drawing::Point(13, 308);
			this->textBoxResultsTab2->Multiline = true;
			this->textBoxResultsTab2->Name = L"textBoxResultsTab2";
			this->textBoxResultsTab2->ScrollBars = System::Windows::Forms::ScrollBars::Vertical;
			this->textBoxResultsTab2->Size = System::Drawing::Size(525, 204);
			this->textBoxResultsTab2->TabIndex = 14;
			// 
			// buttonGCodeTab2
			// 
			this->buttonGCodeTab2->Font = (gcnew System::Drawing::Font(L"Arial Nova Cond", 12, System::Drawing::FontStyle::Bold, System::Drawing::GraphicsUnit::Point,
				static_cast<System::Byte>(204)));
			this->buttonGCodeTab2->Location = System::Drawing::Point(225, 228);
			this->buttonGCodeTab2->Name = L"buttonGCodeTab2";
			this->buttonGCodeTab2->Size = System::Drawing::Size(110, 50);
			this->buttonGCodeTab2->TabIndex = 10;
			this->buttonGCodeTab2->Text = L"G-Code";
			this->buttonGCodeTab2->UseVisualStyleBackColor = true;
			this->buttonGCodeTab2->Click += gcnew System::EventHandler(this, &MainForm::buttonGCodeTab2_Click);
			// 
			// checkBoxTD
			// 
			this->checkBoxTD->AutoSize = true;
			this->checkBoxTD->Location = System::Drawing::Point(13, 263);
			this->checkBoxTD->Name = L"checkBoxTD";
			this->checkBoxTD->Size = System::Drawing::Size(197, 29);
			this->checkBoxTD->TabIndex = 9;
			this->checkBoxTD->Text = L"From Top to Bottom";
			this->checkBoxTD->UseVisualStyleBackColor = true;
			// 
			// checkBoxRL
			// 
			this->checkBoxRL->AutoSize = true;
			this->checkBoxRL->Location = System::Drawing::Point(13, 228);
			this->checkBoxRL->Name = L"checkBoxRL";
			this->checkBoxRL->Size = System::Drawing::Size(182, 29);
			this->checkBoxRL->TabIndex = 8;
			this->checkBoxRL->Text = L"From Right to Left";
			this->checkBoxRL->UseVisualStyleBackColor = true;
			// 
			// textBoxLaserSpeedTab2
			// 
			this->textBoxLaserSpeedTab2->Location = System::Drawing::Point(510, 169);
			this->textBoxLaserSpeedTab2->Name = L"textBoxLaserSpeedTab2";
			this->textBoxLaserSpeedTab2->Size = System::Drawing::Size(147, 32);
			this->textBoxLaserSpeedTab2->TabIndex = 7;
			// 
			// textBoxOverlappingTab2
			// 
			this->textBoxOverlappingTab2->Location = System::Drawing::Point(32, 169);
			this->textBoxOverlappingTab2->Name = L"textBoxOverlappingTab2";
			this->textBoxOverlappingTab2->Size = System::Drawing::Size(147, 32);
			this->textBoxOverlappingTab2->TabIndex = 6;
			// 
			// textBoxWidthTab2
			// 
			this->textBoxWidthTab2->Location = System::Drawing::Point(510, 64);
			this->textBoxWidthTab2->Name = L"textBoxWidthTab2";
			this->textBoxWidthTab2->Size = System::Drawing::Size(147, 32);
			this->textBoxWidthTab2->TabIndex = 5;
			// 
			// textBoxLengthTab2
			// 
			this->textBoxLengthTab2->Location = System::Drawing::Point(32, 64);
			this->textBoxLengthTab2->Name = L"textBoxLengthTab2";
			this->textBoxLengthTab2->Size = System::Drawing::Size(147, 32);
			this->textBoxLengthTab2->TabIndex = 4;
			// 
			// labelLaserSpeedTab2
			// 
			this->labelLaserSpeedTab2->AutoSize = true;
			this->labelLaserSpeedTab2->Location = System::Drawing::Point(392, 126);
			this->labelLaserSpeedTab2->Name = L"labelLaserSpeedTab2";
			this->labelLaserSpeedTab2->Size = System::Drawing::Size(433, 25);
			this->labelLaserSpeedTab2->TabIndex = 3;
			this->labelLaserSpeedTab2->Text = L"Laser Speed (mm/min) – скорость лазера (мм/мин)";
			// 
			// labelOverlappingTab2
			// 
			this->labelOverlappingTab2->AutoSize = true;
			this->labelOverlappingTab2->Location = System::Drawing::Point(8, 126);
			this->labelOverlappingTab2->Name = L"labelOverlappingTab2";
			this->labelOverlappingTab2->Size = System::Drawing::Size(318, 25);
			this->labelOverlappingTab2->TabIndex = 2;
			this->labelOverlappingTab2->Text = L"Overlapping (mm) – перекрытие (мм)";
			// 
			// labelWidthTab2
			// 
			this->labelWidthTab2->AutoSize = true;
			this->labelWidthTab2->Location = System::Drawing::Point(486, 17);
			this->labelWidthTab2->Name = L"labelWidthTab2";
			this->labelWidthTab2->Size = System::Drawing::Size(244, 25);
			this->labelWidthTab2->TabIndex = 1;
			this->labelWidthTab2->Text = L"Width (mm) – ширина (мм) ";
			// 
			// labelLengthTab2
			// 
			this->labelLengthTab2->AutoSize = true;
			this->labelLengthTab2->Location = System::Drawing::Point(8, 17);
			this->labelLengthTab2->Name = L"labelLengthTab2";
			this->labelLengthTab2->Size = System::Drawing::Size(235, 25);
			this->labelLengthTab2->TabIndex = 0;
			this->labelLengthTab2->Text = L"Length (mm) – Длина (мм)";
			// 
			// tabPageAbout
			// 
			this->tabPageAbout->Controls->Add(this->tableLayoutPanelAbout);
			this->tabPageAbout->Location = System::Drawing::Point(4, 34);
			this->tabPageAbout->Name = L"tabPageAbout";
			this->tabPageAbout->Padding = System::Windows::Forms::Padding(3);
			this->tabPageAbout->Size = System::Drawing::Size(831, 515);
			this->tabPageAbout->TabIndex = 2;
			this->tabPageAbout->Text = L"About";
			this->tabPageAbout->UseVisualStyleBackColor = true;
			// 
			// tableLayoutPanelAbout
			// 
			this->tableLayoutPanelAbout->AutoScroll = true;
			this->tableLayoutPanelAbout->ColumnCount = 2;
			this->tableLayoutPanelAbout->ColumnStyles->Add((gcnew System::Windows::Forms::ColumnStyle(System::Windows::Forms::SizeType::Percent,
				25)));
			this->tableLayoutPanelAbout->ColumnStyles->Add((gcnew System::Windows::Forms::ColumnStyle(System::Windows::Forms::SizeType::Percent,
				75)));
			this->tableLayoutPanelAbout->Controls->Add(this->labelAbout, 0, 0);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutVersion, 0, 1);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutSummary, 0, 2);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutGridHeading, 0, 3);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutGrid, 1, 3);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutShapeHeading, 0, 4);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutShape, 1, 4);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutPreviewHeading, 0, 5);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutPreview, 1, 5);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutExportHeading, 0, 6);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutExport, 1, 6);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutDeveloperHeading, 0, 7);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutDeveloper, 1, 7);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutContactHeading, 0, 8);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutContact, 1, 8);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutLicenseHeading, 0, 9);
			this->tableLayoutPanelAbout->Controls->Add(this->labelAboutLicense, 1, 9);
			this->tableLayoutPanelAbout->Dock = System::Windows::Forms::DockStyle::Fill;
			this->tableLayoutPanelAbout->Location = System::Drawing::Point(3, 3);
			this->tableLayoutPanelAbout->Name = L"tableLayoutPanelAbout";
			this->tableLayoutPanelAbout->Padding = System::Windows::Forms::Padding(16);
			this->tableLayoutPanelAbout->RowCount = 10;
			this->tableLayoutPanelAbout->RowStyles->Add((gcnew System::Windows::Forms::RowStyle()));
			this->tableLayoutPanelAbout->RowStyles->Add((gcnew System::Windows::Forms::RowStyle()));
			this->tableLayoutPanelAbout->RowStyles->Add((gcnew System::Windows::Forms::RowStyle()));
			this->tableLayoutPanelAbout->RowStyles->Add((gcnew System::Windows::Forms::RowStyle()));
			this->tableLayoutPanelAbout->RowStyles->Add((gcnew System::Windows::Forms::RowStyle()));
			this->tableLayoutPanelAbout->RowStyles->Add((gcnew System::Windows::Forms::RowStyle()));
			this->tableLayoutPanelAbout->RowStyles->Add((gcnew System::Windows::Forms::RowStyle()));
			this->tableLayoutPanelAbout->RowStyles->Add((gcnew System::Windows::Forms::RowStyle()));
			this->tableLayoutPanelAbout->RowStyles->Add((gcnew System::Windows::Forms::RowStyle()));
			this->tableLayoutPanelAbout->RowStyles->Add((gcnew System::Windows::Forms::RowStyle()));
			this->tableLayoutPanelAbout->Size = System::Drawing::Size(825, 509);
			this->tableLayoutPanelAbout->TabIndex = 0;
			// 
			// labelAbout
			// 
			this->labelAbout->AutoSize = true;
			this->tableLayoutPanelAbout->SetColumnSpan(this->labelAbout, 2);
			this->labelAbout->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAbout->Font = (gcnew System::Drawing::Font(L"Segoe UI", 16, System::Drawing::FontStyle::Bold));
			this->labelAbout->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)), static_cast<System::Int32>(static_cast<System::Byte>(55)),
				static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAbout->Location = System::Drawing::Point(19, 20);
			this->labelAbout->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAbout->Name = L"labelAbout";
			this->labelAbout->Size = System::Drawing::Size(780, 37);
			this->labelAbout->TabIndex = 0;
			this->labelAbout->Text = L"G-Code Generator";
			// 
			// labelAboutVersion
			// 
			this->labelAboutVersion->AutoSize = true;
			this->tableLayoutPanelAbout->SetColumnSpan(this->labelAboutVersion, 2);
			this->labelAboutVersion->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutVersion->Font = (gcnew System::Drawing::Font(L"Segoe UI", 10));
			this->labelAboutVersion->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(90)),
				static_cast<System::Int32>(static_cast<System::Byte>(110)), static_cast<System::Int32>(static_cast<System::Byte>(125)));
			this->labelAboutVersion->Location = System::Drawing::Point(19, 69);
			this->labelAboutVersion->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutVersion->Name = L"labelAboutVersion";
			this->labelAboutVersion->Size = System::Drawing::Size(780, 23);
			this->labelAboutVersion->TabIndex = 1;
			this->labelAboutVersion->Text = L"Version 1.0.0";
			// 
			// labelAboutSummary
			// 
			this->labelAboutSummary->AutoSize = true;
			this->tableLayoutPanelAbout->SetColumnSpan(this->labelAboutSummary, 2);
			this->labelAboutSummary->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutSummary->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutSummary->Location = System::Drawing::Point(19, 104);
			this->labelAboutSummary->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutSummary->Name = L"labelAboutSummary";
			this->labelAboutSummary->Size = System::Drawing::Size(780, 50);
			this->labelAboutSummary->TabIndex = 2;
			this->labelAboutSummary->Text = L"Generate and preview laser melting paths for a laser welding machine in millimetr"
				L"es using absolute coordinates.";
			// 
			// labelAboutGridHeading
			// 
			this->labelAboutGridHeading->AutoSize = true;
			this->labelAboutGridHeading->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutGridHeading->Font = (gcnew System::Drawing::Font(L"Segoe UI", 10.5F, System::Drawing::FontStyle::Bold));
			this->labelAboutGridHeading->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutGridHeading->Location = System::Drawing::Point(19, 166);
			this->labelAboutGridHeading->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutGridHeading->Name = L"labelAboutGridHeading";
			this->labelAboutGridHeading->Size = System::Drawing::Size(185, 50);
			this->labelAboutGridHeading->TabIndex = 3;
			this->labelAboutGridHeading->Text = L"Square grid";
			// 
			// labelAboutGrid
			// 
			this->labelAboutGrid->AutoSize = true;
			this->labelAboutGrid->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutGrid->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)), static_cast<System::Int32>(static_cast<System::Byte>(55)),
				static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutGrid->Location = System::Drawing::Point(217, 166);
			this->labelAboutGrid->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutGrid->Name = L"labelAboutGrid";
			this->labelAboutGrid->Size = System::Drawing::Size(582, 50);
			this->labelAboutGrid->TabIndex = 4;
			this->labelAboutGrid->Text = L"Scan a 15 × 15 mm square in nine 5 × 5 mm cells. Adjust travel speed, track overl"
				L"ap and the pause between cells.";
			// 
			// labelAboutShapeHeading
			// 
			this->labelAboutShapeHeading->AutoSize = true;
			this->labelAboutShapeHeading->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutShapeHeading->Font = (gcnew System::Drawing::Font(L"Segoe UI", 10.5F, System::Drawing::FontStyle::Bold));
			this->labelAboutShapeHeading->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutShapeHeading->Location = System::Drawing::Point(19, 228);
			this->labelAboutShapeHeading->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutShapeHeading->Name = L"labelAboutShapeHeading";
			this->labelAboutShapeHeading->Size = System::Drawing::Size(185, 50);
			this->labelAboutShapeHeading->TabIndex = 5;
			this->labelAboutShapeHeading->Text = L"Small Shape";
			// 
			// labelAboutShape
			// 
			this->labelAboutShape->AutoSize = true;
			this->labelAboutShape->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutShape->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)), static_cast<System::Int32>(static_cast<System::Byte>(55)),
				static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutShape->Location = System::Drawing::Point(217, 228);
			this->labelAboutShape->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutShape->Name = L"labelAboutShape";
			this->labelAboutShape->Size = System::Drawing::Size(582, 50);
			this->labelAboutShape->TabIndex = 6;
			this->labelAboutShape->Text = L"Fill a square or rectangle with a zigzag path. Choose the dimensions, speed, over"
				L"lap and scanning direction.";
			// 
			// labelAboutPreviewHeading
			// 
			this->labelAboutPreviewHeading->AutoSize = true;
			this->labelAboutPreviewHeading->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutPreviewHeading->Font = (gcnew System::Drawing::Font(L"Segoe UI", 10.5F, System::Drawing::FontStyle::Bold));
			this->labelAboutPreviewHeading->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutPreviewHeading->Location = System::Drawing::Point(19, 290);
			this->labelAboutPreviewHeading->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutPreviewHeading->Name = L"labelAboutPreviewHeading";
			this->labelAboutPreviewHeading->Size = System::Drawing::Size(185, 25);
			this->labelAboutPreviewHeading->TabIndex = 7;
			this->labelAboutPreviewHeading->Text = L"Track Preview";
			// 
			// labelAboutPreview
			// 
			this->labelAboutPreview->AutoSize = true;
			this->labelAboutPreview->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutPreview->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutPreview->Location = System::Drawing::Point(217, 290);
			this->labelAboutPreview->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutPreview->Name = L"labelAboutPreview";
			this->labelAboutPreview->Size = System::Drawing::Size(582, 25);
			this->labelAboutPreview->TabIndex = 8;
			this->labelAboutPreview->Text = L"Animate the path to review the scanning sequence.";
			// 
			// labelAboutExportHeading
			// 
			this->labelAboutExportHeading->AutoSize = true;
			this->labelAboutExportHeading->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutExportHeading->Font = (gcnew System::Drawing::Font(L"Segoe UI", 10.5F, System::Drawing::FontStyle::Bold));
			this->labelAboutExportHeading->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutExportHeading->Location = System::Drawing::Point(19, 327);
			this->labelAboutExportHeading->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutExportHeading->Name = L"labelAboutExportHeading";
			this->labelAboutExportHeading->Size = System::Drawing::Size(185, 25);
			this->labelAboutExportHeading->TabIndex = 9;
			this->labelAboutExportHeading->Text = L"Export";
			// 
			// labelAboutExport
			// 
			this->labelAboutExport->AutoSize = true;
			this->labelAboutExport->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutExport->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)), static_cast<System::Int32>(static_cast<System::Byte>(55)),
				static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutExport->Location = System::Drawing::Point(217, 327);
			this->labelAboutExport->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutExport->Name = L"labelAboutExport";
			this->labelAboutExport->Size = System::Drawing::Size(582, 25);
			this->labelAboutExport->TabIndex = 10;
			this->labelAboutExport->Text = L"Save the generated G-code as a .tap or .txt file.";
			// 
			// labelAboutDeveloperHeading
			// 
			this->labelAboutDeveloperHeading->AutoSize = true;
			this->labelAboutDeveloperHeading->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutDeveloperHeading->Font = (gcnew System::Drawing::Font(L"Segoe UI", 10.5F, System::Drawing::FontStyle::Bold));
			this->labelAboutDeveloperHeading->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutDeveloperHeading->Location = System::Drawing::Point(19, 364);
			this->labelAboutDeveloperHeading->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutDeveloperHeading->Name = L"labelAboutDeveloperHeading";
			this->labelAboutDeveloperHeading->Size = System::Drawing::Size(185, 50);
			this->labelAboutDeveloperHeading->TabIndex = 11;
			this->labelAboutDeveloperHeading->Text = L"Developer";
			// 
			// labelAboutDeveloper
			// 
			this->labelAboutDeveloper->AutoSize = true;
			this->labelAboutDeveloper->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutDeveloper->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutDeveloper->Location = System::Drawing::Point(217, 364);
			this->labelAboutDeveloper->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutDeveloper->Name = L"labelAboutDeveloper";
			this->labelAboutDeveloper->Size = System::Drawing::Size(582, 50);
			this->labelAboutDeveloper->TabIndex = 12;
			this->labelAboutDeveloper->Text = L"G-Code Generator was developed by Mohammad Alshah as a tool for planning laser me"
				L"lting experiments in his PhD research.";
			// 
			// labelAboutContactHeading
			// 
			this->labelAboutContactHeading->AutoSize = true;
			this->labelAboutContactHeading->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutContactHeading->Font = (gcnew System::Drawing::Font(L"Segoe UI", 10.5F, System::Drawing::FontStyle::Bold));
			this->labelAboutContactHeading->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutContactHeading->Location = System::Drawing::Point(19, 426);
			this->labelAboutContactHeading->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutContactHeading->Name = L"labelAboutContactHeading";
			this->labelAboutContactHeading->Size = System::Drawing::Size(185, 25);
			this->labelAboutContactHeading->TabIndex = 13;
			this->labelAboutContactHeading->Text = L"Contact";
			// 
			// labelAboutContact
			// 
			this->labelAboutContact->AutoSize = true;
			this->labelAboutContact->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutContact->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutContact->Location = System::Drawing::Point(217, 426);
			this->labelAboutContact->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutContact->Name = L"labelAboutContact";
			this->labelAboutContact->Size = System::Drawing::Size(582, 25);
			this->labelAboutContact->TabIndex = 14;
			this->labelAboutContact->Text = L"mohammadalshah96@gmail.com";
			// 
			// labelAboutLicenseHeading
			// 
			this->labelAboutLicenseHeading->AutoSize = true;
			this->labelAboutLicenseHeading->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutLicenseHeading->Font = (gcnew System::Drawing::Font(L"Segoe UI", 10.5F, System::Drawing::FontStyle::Bold));
			this->labelAboutLicenseHeading->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutLicenseHeading->Location = System::Drawing::Point(19, 463);
			this->labelAboutLicenseHeading->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutLicenseHeading->Name = L"labelAboutLicenseHeading";
			this->labelAboutLicenseHeading->Size = System::Drawing::Size(185, 50);
			this->labelAboutLicenseHeading->TabIndex = 15;
			this->labelAboutLicenseHeading->Text = L"License";
			// 
			// labelAboutLicense
			// 
			this->labelAboutLicense->AutoSize = true;
			this->labelAboutLicense->Dock = System::Windows::Forms::DockStyle::Fill;
			this->labelAboutLicense->ForeColor = System::Drawing::Color::FromArgb(static_cast<System::Int32>(static_cast<System::Byte>(40)),
				static_cast<System::Int32>(static_cast<System::Byte>(55)), static_cast<System::Int32>(static_cast<System::Byte>(70)));
			this->labelAboutLicense->Location = System::Drawing::Point(217, 463);
			this->labelAboutLicense->Margin = System::Windows::Forms::Padding(3, 4, 10, 8);
			this->labelAboutLicense->Name = L"labelAboutLicense";
			this->labelAboutLicense->Size = System::Drawing::Size(582, 50);
			this->labelAboutLicense->TabIndex = 16;
			this->labelAboutLicense->Text = L"Copyright © 2024–2026 Mohammad Alshah. Released under the MIT License";
			// 
			// toolTip1
			// 
			this->toolTip1->AutomaticDelay = 100;
			this->toolTip1->AutoPopDelay = 20000;
			this->toolTip1->InitialDelay = 100;
			this->toolTip1->IsBalloon = true;
			this->toolTip1->ReshowDelay = 20;
			this->toolTip1->ToolTipIcon = System::Windows::Forms::ToolTipIcon::Info;
			this->toolTip1->ToolTipTitle = L"Comma or Dot";
			// 
			// MainForm
			// 
			this->AutoScaleDimensions = System::Drawing::SizeF(10, 25);
			this->AutoScaleMode = System::Windows::Forms::AutoScaleMode::Font;
			this->BackColor = System::Drawing::SystemColors::Control;
			this->ClientSize = System::Drawing::Size(839, 553);
			this->Controls->Add(this->tabControl1);
			this->Font = (gcnew System::Drawing::Font(L"Arial Nova Cond", 12, System::Drawing::FontStyle::Regular, System::Drawing::GraphicsUnit::Point,
				static_cast<System::Byte>(204)));
			this->FormBorderStyle = System::Windows::Forms::FormBorderStyle::SizableToolWindow;
			this->Icon = (cli::safe_cast<System::Drawing::Icon^>(resources->GetObject(L"$this.Icon")));
			this->Margin = System::Windows::Forms::Padding(3, 5, 3, 5);
			this->MaximizeBox = false;
			this->Name = L"MainForm";
			this->Text = L"G-Code Generator by Mohammad Alshah";
			this->tabControl1->ResumeLayout(false);
			this->tabPageSquare15X15->ResumeLayout(false);
			this->tabPageSquare15X15->PerformLayout();
			(cli::safe_cast<System::ComponentModel::ISupportInitialize^>(this->pictureBoxPreviewTab1))->EndInit();
			this->tabPageSmallShape->ResumeLayout(false);
			this->tabPageSmallShape->PerformLayout();
			(cli::safe_cast<System::ComponentModel::ISupportInitialize^>(this->pictureBoxPreviewTab2))->EndInit();
			this->tabPageAbout->ResumeLayout(false);
			this->tableLayoutPanelAbout->ResumeLayout(false);
			this->tableLayoutPanelAbout->PerformLayout();
			this->ResumeLayout(false);

		}
#pragma endregion

		double start(double x1, double y1, double l, double F, double t) {
			textBox1->AppendText("%\r\nG21\r\nG90\r\nG92 X0 Y0\r\nG0 X0 Y0\r\nM3\r\n");
			textBox1->AppendText("G1 X"); textBox1->AppendText(l.ToString()); textBox1->AppendText(" F"); textBox1->AppendText(F.ToString());
			textBox1->AppendText("\r\nY"); textBox1->AppendText(l.ToString()); textBox1->AppendText("\r\nX"); textBox1->AppendText(x1.ToString()); textBox1->AppendText(" Y"); textBox1->AppendText(l.ToString()); textBox1->AppendText("\r\nX"); textBox1->AppendText(x1.ToString()); textBox1->AppendText(" Y"); textBox1->AppendText(x1.ToString());
			textBox1->AppendText("\r\nM5\r\nG4 P"); textBox1->AppendText(t.ToString()); textBox1->AppendText(".\r\n");
			textBox1->AppendText("M3\r\nG1\r\n");
			return 0;
		}

		double XLR(double x1, double y1, double y2, double o, double X) {
			int z = 0;
			for (int i = 1; i <= X / o + 1; i++) {     //overlapping on X axis from LEFT to RIGHT
				textBox1->AppendText("X"); textBox1->AppendText(x1.ToString()); textBox1->AppendText("\r\n");
				x1 += o;
				if (z % 2 == 0) {
					textBox1->AppendText("Y"); textBox1->AppendText(y2.ToString()); textBox1->AppendText("\r\n");
				}
				else
				{
					textBox1->AppendText("Y"); textBox1->AppendText(y1.ToString()); textBox1->AppendText("\r\n");
				}
				z++;
			}
			z = 0;
			return 0;
		}

		double XRL(double x2, double y1, double y2, double o, double X) {
			int z = 0;
			for (int i = 1; i <= X / o + 1; i++) {   //overlapping on X axis from RIGHT to LEFT
				textBox1->AppendText("X"); textBox1->AppendText(x2.ToString()); textBox1->AppendText("\r\n");
				x2 -= o;
				if (z % 2 == 0) {
					textBox1->AppendText("Y"); textBox1->AppendText(y2.ToString()); textBox1->AppendText("\r\n");
				}
				else
				{
					textBox1->AppendText("Y"); textBox1->AppendText(y1.ToString()); textBox1->AppendText("\r\n");
				}
				z++;
			}
			return 0;
		}

		double YDU(double y1, double x1, double x2, double o, double X) {
			int z = 0;
			for (int i = 1; i <= X / o + 1; i++) {     //overlapping on Y axis from DOWN to UP
				textBox1->AppendText("Y"); textBox1->AppendText(y1.ToString()); textBox1->AppendText("\r\n");
				y1 += o;
				if (z % 2 == 0) {
					textBox1->AppendText("X"); textBox1->AppendText(x2.ToString()); textBox1->AppendText("\r\n");
				}
				else
				{
					textBox1->AppendText("X"); textBox1->AppendText(x1.ToString()); textBox1->AppendText("\r\n");
				}
				z++;
			}
			return 0;
		}

		double YUD(double y2, double x1, double x2, double o, double X) {
			int z = 0;
			for (int i = 1; i <= X / o + 1; i++) {     //overlapping on Y axis from UP to DOWN
				textBox1->AppendText("Y"); textBox1->AppendText(y2.ToString()); textBox1->AppendText("\r\n");
				y2 -= o;
				if (z % 2 == 0) {
					textBox1->AppendText("X"); textBox1->AppendText(x2.ToString()); textBox1->AppendText("\r\n");
				}
				else
				{
					textBox1->AppendText("X"); textBox1->AppendText(x1.ToString()); textBox1->AppendText("\r\n");
				}
				z++;
			}
			return 0;
		}
		double finish() {
			textBox1->AppendText("M5\r\nM30\r\n%");
			return 0;
		}


private: bool TryParseFlexibleDouble(String^ input, double% result) {
	result = 0.0;
	if (String::IsNullOrWhiteSpace(input)) {
		return false;
	}

	String^ normalized = input->Trim();
	String^ decimalSeparator = CultureInfo::CurrentCulture->NumberFormat->NumberDecimalSeparator;
	normalized = normalized->Replace(",", decimalSeparator)->Replace(".", decimalSeparator);

	if (Double::TryParse(normalized, NumberStyles::Float, CultureInfo::CurrentCulture, result)) {
		return true;
	}

	return Double::TryParse(normalized, NumberStyles::Float, CultureInfo::InvariantCulture, result);
}

private: bool TryReadInput(TextBox^ textBox, String^ fieldName, double% value, bool allowZero) {
	if (!TryParseFlexibleDouble(textBox->Text, value) || (!allowZero && value <= 0.0) || (allowZero && value < 0.0)) {
		MessageBox::Show("Please enter a valid value for " + fieldName + ".", "Invalid Input", MessageBoxButtons::OK, MessageBoxIcon::Error);
		textBox->SelectAll();
		textBox->Focus();
		return false;
	}

	textBox->Text = value.ToString("0.###", CultureInfo::CurrentCulture);
	return true;
}

private: void SaveGeneratedText(String^ textContent) {
	if (String::IsNullOrWhiteSpace(textContent)) {
		MessageBox::Show("Generate G-code first before saving.", "Nothing To Save", MessageBoxButtons::OK, MessageBoxIcon::Warning);
		return;
	}

	SaveFileDialog^ saveDialog = gcnew SaveFileDialog();
	saveDialog->InitialDirectory = Environment::GetFolderPath(Environment::SpecialFolder::DesktopDirectory);
	saveDialog->Filter = "tap files (*.tap)|*.tap|txt files (*.txt)|*.txt|All files (*.*)|*.*";
	saveDialog->FilterIndex = 1;
	saveDialog->RestoreDirectory = true;

	if (saveDialog->ShowDialog() == System::Windows::Forms::DialogResult::OK) {
		StreamWriter^ writer = gcnew StreamWriter(saveDialog->FileName);
		writer->Write(textContent);
		writer->Close();
		MessageBox::Show("File saved successfully at path: " + saveDialog->FileName, "Save File", MessageBoxButtons::OK, MessageBoxIcon::Information);
	}
}

private: void StylePrimaryButton(Button^ button, Color accentColor) {
	button->BackColor = accentColor;
	button->ForeColor = Color::White;
	button->FlatStyle = FlatStyle::Flat;
	button->FlatAppearance->BorderSize = 0;
	button->Cursor = Cursors::Hand;
}

private: void StyleSecondaryButton(Button^ button, Color accentColor) {
	button->BackColor = Color::White;
	button->ForeColor = accentColor;
	button->FlatStyle = FlatStyle::Flat;
	button->FlatAppearance->BorderSize = 1;
	button->FlatAppearance->BorderColor = accentColor;
	button->Cursor = Cursors::Hand;
}

private: void ApplyThemeToTextBoxes(Control^ parent) {
	for each (Control ^ control in parent->Controls) {
		TextBox^ tb = dynamic_cast<TextBox^>(control);
		if (tb != nullptr) {
			tb->BorderStyle = BorderStyle::FixedSingle;
			if (tb->Multiline) {
				tb->BackColor = Color::FromArgb(250, 252, 253);
				tb->Font = gcnew System::Drawing::Font(L"Consolas", 10);
			}
			else {
				tb->BackColor = Color::White;
			}
		}

		if (control->Controls->Count > 0) {
			ApplyThemeToTextBoxes(control);
		}
	}
}

private: void InitializeIndustrialTheme() {
	Color formColor = Color::FromArgb(236, 241, 244);
	Color pageColor = Color::FromArgb(244, 247, 249);
	Color accentColor = Color::FromArgb(32, 110, 133);

	this->BackColor = formColor;
	this->Font = gcnew System::Drawing::Font(L"Segoe UI", 10.5f);
	this->FormBorderStyle = System::Windows::Forms::FormBorderStyle::FixedSingle;

	tabControl1->Font = gcnew System::Drawing::Font(L"Segoe UI Semibold", 10.5f, System::Drawing::FontStyle::Bold);
	tabPageSquare15X15->BackColor = pageColor;
	tabPageSmallShape->BackColor = pageColor;
	tabPageAbout->BackColor = pageColor;

	StylePrimaryButton(buttonResult, accentColor);
	StyleSecondaryButton(buttonSaveFile1, accentColor);
	StylePrimaryButton(buttonGCodeTab2, accentColor);
	StyleSecondaryButton(buttonSaveFile2, accentColor);

	label1->ForeColor = accentColor;
	labelAbout->ForeColor = Color::FromArgb(55, 65, 72);

	ApplyThemeToTextBoxes(this);
}

private: void DrawGrid(Graphics^ graphics, System::Drawing::Size size) {
	Pen^ gridPen = gcnew Pen(Color::FromArgb(224, 230, 235), 1.0f);

	for (int i = 1; i <= 5; i++) {
		int x = (size.Width * i) / 6;
		graphics->DrawLine(gridPen, x, 0, x, size.Height);
		int y = (size.Height * i) / 6;
		graphics->DrawLine(gridPen, 0, y, size.Width, y);
	}

	delete gridPen;
}

private: void DrawPlaceholderPreview(PictureBox^ pictureBox, String^ message) {
	if (pictureBox == nullptr) {
		return;
	}

	Bitmap^ frame = gcnew Bitmap(Math::Max(2, pictureBox->Width), Math::Max(2, pictureBox->Height));
	Graphics^ g = Graphics::FromImage(frame);
	g->SmoothingMode = SmoothingMode::AntiAlias;
	g->Clear(Color::FromArgb(248, 250, 252));
	DrawGrid(g, frame->Size);

	StringFormat^ format = gcnew StringFormat();
	format->Alignment = StringAlignment::Center;
	format->LineAlignment = StringAlignment::Center;
	System::Drawing::Font^ infoFont = gcnew System::Drawing::Font(L"Segoe UI", 9.5f, System::Drawing::FontStyle::Italic);
	Brush^ textBrush = gcnew SolidBrush(Color::FromArgb(110, 120, 130));
	RectangleF bounds = RectangleF(10.0f, 10.0f, (float)frame->Width - 20.0f, (float)frame->Height - 20.0f);
	g->DrawString(message, infoFont, textBrush, bounds, format);

	delete textBrush;
	delete infoFont;
	delete format;
	delete g;

	Image^ oldImage = pictureBox->Image;
	pictureBox->Image = frame;
	if (oldImage != nullptr) {
		delete oldImage;
	}
}

private: array<PointF>^ TransformPathToCanvas(List<PointF>^ points, System::Drawing::Size canvasSize) {
	array<PointF>^ transformed = gcnew array<PointF>(points->Count);
	if (points->Count == 0) {
		return transformed;
	}

	float minX = points[0].X;
	float maxX = points[0].X;
	float minY = points[0].Y;
	float maxY = points[0].Y;

	for each (PointF p in points) {
		minX = Math::Min(minX, p.X);
		maxX = Math::Max(maxX, p.X);
		minY = Math::Min(minY, p.Y);
		maxY = Math::Max(maxY, p.Y);
	}

	float width = Math::Max(0.001f, maxX - minX);
	float height = Math::Max(0.001f, maxY - minY);
	float padding = 16.0f;
	float drawWidth = Math::Max(2.0f, (float)canvasSize.Width - (padding * 2.0f));
	float drawHeight = Math::Max(2.0f, (float)canvasSize.Height - (padding * 2.0f));
	float scale = Math::Min(drawWidth / width, drawHeight / height);
	float offsetX = ((float)canvasSize.Width - (width * scale)) / 2.0f;
	float offsetY = ((float)canvasSize.Height - (height * scale)) / 2.0f;

	for (int i = 0; i < points->Count; i++) {
		float screenX = offsetX + ((points[i].X - minX) * scale);
		float screenY = (float)canvasSize.Height - (offsetY + ((points[i].Y - minY) * scale));
		transformed[i] = PointF(screenX, screenY);
	}

	return transformed;
}

private: void RenderPreviewFrame(PictureBox^ pictureBox, List<PointF>^ points, int visiblePoints) {
	if (pictureBox == nullptr) {
		return;
	}

	if (points == nullptr || points->Count < 2) {
		DrawPlaceholderPreview(pictureBox, L"Generate G-Code first");
		return;
	}

	Bitmap^ frame = gcnew Bitmap(Math::Max(2, pictureBox->Width), Math::Max(2, pictureBox->Height));
	Graphics^ g = Graphics::FromImage(frame);
	g->SmoothingMode = SmoothingMode::AntiAlias;
	g->Clear(Color::FromArgb(248, 250, 252));
	DrawGrid(g, frame->Size);

	array<PointF>^ transformed = TransformPathToCanvas(points, frame->Size);
	int safeCount = Math::Max(2, Math::Min(visiblePoints, transformed->Length));
	array<PointF>^ visible = gcnew array<PointF>(safeCount);
	Array::Copy(transformed, visible, safeCount);

	Pen^ trackPen = gcnew Pen(Color::FromArgb(32, 110, 133), 2.4f);
	trackPen->StartCap = LineCap::Round;
	trackPen->EndCap = LineCap::Round;
	g->DrawLines(trackPen, visible);

	Brush^ startBrush = gcnew SolidBrush(Color::FromArgb(80, 160, 90));
	Brush^ endBrush = gcnew SolidBrush(Color::FromArgb(220, 95, 70));
	g->FillEllipse(startBrush, visible[0].X - 4.0f, visible[0].Y - 4.0f, 8.0f, 8.0f);
	g->FillEllipse(endBrush, visible[safeCount - 1].X - 5.0f, visible[safeCount - 1].Y - 5.0f, 10.0f, 10.0f);

	delete endBrush;
	delete startBrush;
	delete trackPen;
	delete g;

	Image^ oldImage = pictureBox->Image;
	pictureBox->Image = frame;
	if (oldImage != nullptr) {
		delete oldImage;
	}
}

private: List<PointF>^ ExtractPathPoints(String^ gcodeText) {
	List<PointF>^ points = gcnew List<PointF>();
	if (String::IsNullOrWhiteSpace(gcodeText)) {
		return points;
	}

	array<String^>^ lines = gcodeText->Split(gcnew array<String^> {"\r\n", "\n"}, StringSplitOptions::RemoveEmptyEntries);
	double currentX = 0.0;
	double currentY = 0.0;
	bool hasPoint = false;

	for each (String ^ rawLine in lines) {
		String^ line = rawLine->Trim();
		if (line->Length == 0) {
			continue;
		}

		bool moved = false;
		Match^ xMatch = axisRegexX->Match(line);
		if (xMatch->Success) {
			double parsedX = 0.0;
			if (TryParseFlexibleDouble(xMatch->Groups[1]->Value, parsedX)) {
				currentX = parsedX;
				moved = true;
			}
		}

		Match^ yMatch = axisRegexY->Match(line);
		if (yMatch->Success) {
			double parsedY = 0.0;
			if (TryParseFlexibleDouble(yMatch->Groups[1]->Value, parsedY)) {
				currentY = parsedY;
				moved = true;
			}
		}

		if (moved) {
			PointF point((float)currentX, (float)currentY);
			if (!hasPoint) {
				points->Add(point);
				hasPoint = true;
			}
			else {
				PointF previous = points[points->Count - 1];
				if (Math::Abs(previous.X - point.X) > 0.0001f || Math::Abs(previous.Y - point.Y) > 0.0001f) {
					points->Add(point);
				}
			}
		}
	}

	return points;
}

private: void StartPreviewAnimationTab1() {
	timerPreviewTab1->Stop();
	previewPointsTab1 = ExtractPathPoints(textBox1->Text);
	if (previewPointsTab1->Count < 2) {
		DrawPlaceholderPreview(pictureBoxPreviewTab1, L"Generate G-Code first");
		return;
	}

	previewIndexTab1 = Math::Min(2, previewPointsTab1->Count);
	RenderPreviewFrame(pictureBoxPreviewTab1, previewPointsTab1, previewIndexTab1);
	timerPreviewTab1->Start();
}

private: void StartPreviewAnimationTab2() {
	timerPreviewTab2->Stop();
	previewPointsTab2 = ExtractPathPoints(textBoxResultsTab2->Text);
	if (previewPointsTab2->Count < 2) {
		DrawPlaceholderPreview(pictureBoxPreviewTab2, L"Generate G-Code first");
		return;
	}

	previewIndexTab2 = Math::Min(2, previewPointsTab2->Count);
	RenderPreviewFrame(pictureBoxPreviewTab2, previewPointsTab2, previewIndexTab2);
	timerPreviewTab2->Start();
}

private: System::Void timerPreviewTab1_Tick(System::Object^ sender, System::EventArgs^ e) {
	if (previewPointsTab1 == nullptr || previewPointsTab1->Count < 2) {
		timerPreviewTab1->Stop();
		return;
	}

	previewIndexTab1 = Math::Min(previewIndexTab1 + 2, previewPointsTab1->Count);
	RenderPreviewFrame(pictureBoxPreviewTab1, previewPointsTab1, previewIndexTab1);
	if (previewIndexTab1 >= previewPointsTab1->Count) {
		timerPreviewTab1->Stop();
	}
}

private: System::Void timerPreviewTab2_Tick(System::Object^ sender, System::EventArgs^ e) {
	if (previewPointsTab2 == nullptr || previewPointsTab2->Count < 2) {
		timerPreviewTab2->Stop();
		return;
	}

	previewIndexTab2 = Math::Min(previewIndexTab2 + 2, previewPointsTab2->Count);
	RenderPreviewFrame(pictureBoxPreviewTab2, previewPointsTab2, previewIndexTab2);
	if (previewIndexTab2 >= previewPointsTab2->Count) {
		timerPreviewTab2->Stop();
	}
}

private: System::Void buttonAnimateTab1_Click(System::Object^ sender, System::EventArgs^ e) {
	StartPreviewAnimationTab1();
}

private: System::Void buttonAnimateTab2_Click(System::Object^ sender, System::EventArgs^ e) {
	StartPreviewAnimationTab2();
}

private: System::Void checkBoxRL_CheckedChanged(System::Object^ sender, System::EventArgs^ e) {
	if (checkBoxRL->Checked) {
		checkBoxTD->Checked = false;
	}
}

private: System::Void checkBoxTD_CheckedChanged(System::Object^ sender, System::EventArgs^ e) {
	if (checkBoxTD->Checked) {
		checkBoxRL->Checked = false;
	}
}

private: void InitializePreviewControls() {
	Color accentColor = Color::FromArgb(32, 110, 133);

	labelPreviewTab1->ForeColor = accentColor;
	labelPreviewTab2->ForeColor = accentColor;
	pictureBoxPreviewTab1->BackColor = Color::White;
	pictureBoxPreviewTab2->BackColor = Color::White;

	StyleSecondaryButton(buttonAnimateTab1, accentColor);
	StyleSecondaryButton(buttonAnimateTab2, accentColor);

	timerPreviewTab1 = gcnew Timer(this->components);
	timerPreviewTab1->Interval = 35;
	timerPreviewTab1->Tick += gcnew EventHandler(this, &MainForm::timerPreviewTab1_Tick);

	timerPreviewTab2 = gcnew Timer(this->components);
	timerPreviewTab2->Interval = 35;
	timerPreviewTab2->Tick += gcnew EventHandler(this, &MainForm::timerPreviewTab2_Tick);

	previewPointsTab1 = gcnew List<PointF>();
	previewPointsTab2 = gcnew List<PointF>();
	previewIndexTab1 = 0;
	previewIndexTab2 = 0;

	axisRegexX = gcnew Regex("X\\s*(-?\\d+(?:[\\.,]\\d+)?)", RegexOptions::IgnoreCase | RegexOptions::CultureInvariant);
	axisRegexY = gcnew Regex("Y\\s*(-?\\d+(?:[\\.,]\\d+)?)", RegexOptions::IgnoreCase | RegexOptions::CultureInvariant);

	checkBoxRL->Checked = true;
	checkBoxRL->CheckedChanged += gcnew EventHandler(this, &MainForm::checkBoxRL_CheckedChanged);
	checkBoxTD->CheckedChanged += gcnew EventHandler(this, &MainForm::checkBoxTD_CheckedChanged);

	DrawPlaceholderPreview(pictureBoxPreviewTab1, L"Generate G-Code first");
	DrawPlaceholderPreview(pictureBoxPreviewTab2, L"Generate G-Code first");
}
private: System::Void buttonResult_Click(System::Object^ sender, System::EventArgs^ e) {
	double F = 0.0;
	double t = 0.0;
	double o = 0.0;

	if (!TryReadInput(textBoxLaserSpeed, "Laser Speed", F, false) ||
		!TryReadInput(textBoxWaitingTime, "Waiting Time", t, true) ||
		!TryReadInput(textBoxOverlapping, "Overlapping", o, false)) {
		return;
	}

	textBox1->Text = String::Empty;
	double x1, x2, y1, y2, l;
	x1 = 0;
	x2 = 5;
	l = 15;
	y1 = 0;
	y2 = 5;
	double X = x2;

	start(x1, y1, l, F, t);
	XLR(x1, y1, y2, o, X);
	textBox1->AppendText("M5\r\n");
	textBox1->AppendText("G0 X"); textBox1->AppendText(l.ToString()); textBox1->AppendText(" Y"); textBox1->AppendText(l.ToString()); textBox1->AppendText("\r\n");
	textBox1->AppendText("G4 P"); textBox1->AppendText(t.ToString()); textBox1->AppendText(".\r\n");
	textBox1->AppendText("M3\r\nG1\r\n");
	XRL(l, l - y2, l, o, X);
	textBox1->AppendText("M5\r\n");
	textBox1->AppendText("G0 X"); textBox1->AppendText(x2.ToString()); textBox1->AppendText(" Y"); textBox1->AppendText(y2.ToString()); textBox1->AppendText("\r\n");
	textBox1->AppendText("G4 P"); textBox1->AppendText(t.ToString()); textBox1->AppendText(".\r\n");
	textBox1->AppendText("M3\r\nG1\r\n");
	XLR(x2, y2, l - y2, o, X);
	textBox1->AppendText("M5\r\n");
	textBox1->AppendText("G0 X"); textBox1->AppendText(l.ToString()); textBox1->AppendText(" Y"); textBox1->AppendText(y2.ToString()); textBox1->AppendText("\r\n");
	textBox1->AppendText("G4 P"); textBox1->AppendText(t.ToString()); textBox1->AppendText(".\r\n");
	textBox1->AppendText("M3\r\nG1\r\n");
	XRL(l, y1, y2, o, X);
	textBox1->AppendText("M5\r\n");
	textBox1->AppendText("G0 X"); textBox1->AppendText(x1.ToString()); textBox1->AppendText(" Y"); textBox1->AppendText(l.ToString()); textBox1->AppendText("\r\n");
	textBox1->AppendText("G4 P"); textBox1->AppendText(t.ToString()); textBox1->AppendText(".\r\n");
	textBox1->AppendText("M3\r\nG1\r\n");
	XLR(x1, l - y2, l, o, X);
	textBox1->AppendText("M5\r\n");
	textBox1->AppendText("G0 X"); textBox1->AppendText(x2.ToString()); textBox1->AppendText(" Y"); textBox1->AppendText(y1.ToString()); textBox1->AppendText("\r\n");
	textBox1->AppendText("G4 P"); textBox1->AppendText(t.ToString()); textBox1->AppendText(".\r\n");
	textBox1->AppendText("M3\r\nG1\r\n");
	YDU(y1, x2, l - x2, o, X);
	textBox1->AppendText("M5\r\n");
	textBox1->AppendText("G0 X"); textBox1->AppendText((l - x2).ToString()); textBox1->AppendText(" Y"); textBox1->AppendText(l.ToString()); textBox1->AppendText("\r\n");
	textBox1->AppendText("G4 P"); textBox1->AppendText(t.ToString()); textBox1->AppendText(".\r\n");
	textBox1->AppendText("M3\r\nG1\r\n");
	YUD(l, x2, l - x2, o, X);
	textBox1->AppendText("M5\r\n");
	textBox1->AppendText("G0 X"); textBox1->AppendText(l.ToString()); textBox1->AppendText(" Y"); textBox1->AppendText(y2.ToString()); textBox1->AppendText("\r\n");
	textBox1->AppendText("G4 P"); textBox1->AppendText(t.ToString()); textBox1->AppendText(".\r\n");
	textBox1->AppendText("M3\r\nG1\r\n");
	YDU(y2, l - x2, l, o, X);
	textBox1->AppendText("M5\r\n");
	textBox1->AppendText("G0 X"); textBox1->AppendText(x1.ToString()); textBox1->AppendText(" Y"); textBox1->AppendText(y2.ToString()); textBox1->AppendText("\r\n");
	textBox1->AppendText("G4 P"); textBox1->AppendText(t.ToString()); textBox1->AppendText(".\r\n");
	textBox1->AppendText("M3\r\nG1\r\n");
	YDU(y2, x1, x2, o, X);
	finish();

	StartPreviewAnimationTab1();
}

private: System::Void buttonGCodeTab2_Click(System::Object^ sender, System::EventArgs^ e) {
	double l = 0.0;
	double d = 0.0;
	double o = 0.0;
	double F = 0.0;

	if (!TryReadInput(textBoxLengthTab2, "Length", l, false) ||
		!TryReadInput(textBoxWidthTab2, "Width", d, false) ||
		!TryReadInput(textBoxOverlappingTab2, "Overlapping", o, false) ||
		!TryReadInput(textBoxLaserSpeedTab2, "Laser Speed", F, false)) {
		return;
	}

	if (!checkBoxRL->Checked && !checkBoxTD->Checked) {
		MessageBox::Show("Please select a scanning direction.", "Direction Required", MessageBoxButtons::OK, MessageBoxIcon::Warning);
		return;
	}

	textBoxResultsTab2->Text = String::Empty;
	double x1 = 0;
	double y1 = 0;
	int z = 0;
	double X = l;
	double Y = d;

	if (checkBoxRL->Checked) {
		textBoxResultsTab2->AppendText("%\r\nG21\r\nG90\r\nG92 X0 Y0\r\nG0 X0 Y0\r\nM3\r\nG1");
		textBoxResultsTab2->AppendText(" F"); textBoxResultsTab2->AppendText(F.ToString()); textBoxResultsTab2->AppendText("\r\n");
		for (int i = 1; i <= X / o + 1; i++) {
			textBoxResultsTab2->AppendText("X"); textBoxResultsTab2->AppendText(x1.ToString()); textBoxResultsTab2->AppendText("\r\n");
			x1 += o;
			if (z % 2 == 0) {
				textBoxResultsTab2->AppendText("Y"); textBoxResultsTab2->AppendText(d.ToString()); textBoxResultsTab2->AppendText("\r\n");
			}
			else {
				textBoxResultsTab2->AppendText("Y"); textBoxResultsTab2->AppendText(y1.ToString()); textBoxResultsTab2->AppendText("\r\n");
			}
			z++;
		}
		textBoxResultsTab2->AppendText("M5\r\nM30\r\n%");
	}
	else {
		textBoxResultsTab2->AppendText("%\r\no0001\r\nG21\r\nG90\r\nG92 X0 Y0\r\nG0 X0 Y0\r\nM3\r\nG1");
		textBoxResultsTab2->AppendText(" F"); textBoxResultsTab2->AppendText(F.ToString()); textBoxResultsTab2->AppendText("\r\n");
		for (int i = 1; i <= Y / o + 1; i++) {
			textBoxResultsTab2->AppendText("Y"); textBoxResultsTab2->AppendText(y1.ToString()); textBoxResultsTab2->AppendText("\r\n");
			y1 += o;
			if (z % 2 == 0) {
				textBoxResultsTab2->AppendText("X"); textBoxResultsTab2->AppendText(l.ToString()); textBoxResultsTab2->AppendText("\r\n");
			}
			else {
				textBoxResultsTab2->AppendText("X"); textBoxResultsTab2->AppendText(x1.ToString()); textBoxResultsTab2->AppendText("\r\n");
			}
			z++;
		}
		textBoxResultsTab2->AppendText("M5\r\nM30\r\n%");
	}

	StartPreviewAnimationTab2();
}

private: System::Void buttonSaveFile1_Click(System::Object^ sender, System::EventArgs^ e) {
	SaveGeneratedText(textBox1->Text);
}

private: System::Void buttonSaveFile2_Click(System::Object^ sender, System::EventArgs^ e) {
	SaveGeneratedText(textBoxResultsTab2->Text);
}

private: System::Void InitializeTextBoxHandlers() {
		   // Recursively add Leave event handler to all TextBoxes in the form
		   RegisterTextBoxLeaveHandler(this);
	   }

private: System::Void RegisterTextBoxLeaveHandler(Control^ parent) {
	for each (Control ^ control in parent->Controls) {
		TextBox^ textBox = dynamic_cast<TextBox^>(control);
		if (textBox != nullptr) {
			if (textBox->Name != "textBox1" && textBox->Name != "textBoxResultsTab2") {
				textBox->Leave += gcnew System::EventHandler(this, &MainForm::textBox_Leave);
			}
		}
		if (control->Controls->Count > 0) {
			RegisterTextBoxLeaveHandler(control);
		}
	}
}

	   // The event handler that will be used by all TextBoxes
private: System::Void textBox_Leave(System::Object^ sender, System::EventArgs^ e) {
	TextBox^ textBox = dynamic_cast<TextBox^>(sender);
	if (textBox == nullptr) {
		return;
	}

	if (String::IsNullOrWhiteSpace(textBox->Text)) {
		return;
	}

	double parsed = 0.0;
	if (!TryParseFlexibleDouble(textBox->Text, parsed) || parsed < 0.0) {
		MessageBox::Show("Invalid input. Please enter a valid positive number.", "Validation Error", MessageBoxButtons::OK, MessageBoxIcon::Error);
		textBox->Clear();
		textBox->Focus();
		return;
	}

	textBox->Text = parsed.ToString("0.###", CultureInfo::CurrentCulture);
}

};
}
